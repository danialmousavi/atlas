"""Link every pushed commit to its GitLab issue (CI job `commit-issues`).

For each new commit ``type: <project>-<area>-<words> #N``:
  - adds a note with the commit link to issue #N (once per commit),
  - adds labels ``type::<type>``, ``area::<area>``, ``assist::<level>``
    (and ``assist::agent`` when an agent made the commit),
  - closes #N when the commit lands on ``develop``.
A commit without ``#N`` gets its own issue, titled with the header.

Env (GitLab predefined): CI_API_V4_URL, CI_PROJECT_ID, CI_PROJECT_URL,
CI_COMMIT_BEFORE_SHA, CI_COMMIT_SHA, CI_COMMIT_BRANCH.
Env (CI/CD variable, masked): ISSUE_BOT_TOKEN (project access token, Reporter, api).
Optional: COMMIT_ISSUE_FROM=<sha> backfills every commit after <sha>.

Usage: commit_to_issue.py [--dry-run]
"""

import os
import sys
from dataclasses import dataclass

from conventions import AssistConvention, CommitConvention
from git_cli import Git
from gitlab_api import GitLabClient


@dataclass(frozen=True)
class Commit:
    """One commit as read from git."""

    sha: str
    author: str
    message: str

    @property
    def short(self) -> str:
        """First 8 characters of the SHA."""
        return self.sha[:8]

    @property
    def header(self) -> str:
        """First line of the message."""
        return self.message.splitlines()[0]


class GitHistory:
    """Read the commits a push introduced."""

    ZERO_SHA = "0" * 40
    MAX_COMMITS = 100

    def commits(self, before: str, head: str) -> list[Commit]:
        """Non-merge commits in ``before..head`` (only ``head`` on a new branch)."""
        new_branch = before in {"", self.ZERO_SHA}
        raw = Git.run(
            "log",
            "--no-merges",
            f"--max-count={1 if new_branch else self.MAX_COMMITS}",
            "--reverse",
            "--format=%H%x00%an%x00%B%x01",
            head if new_branch else f"{before}..{head}",
        )
        found = []
        for entry in raw.split("\x01"):
            if entry.strip():
                sha, author, message = entry.strip("\n").split("\x00", 2)
                found.append(Commit(sha, author, message.strip()))
        return found


class CommitIssueBot:
    """Attach each commit to its issue, or open one for commits without #N."""

    def __init__(self, env: dict[str, str], *, dry_run: bool) -> None:
        self.env = env
        self.dry_run = dry_run
        self.branch = env.get("CI_COMMIT_BRANCH", "local")
        self.project_url = env.get("CI_PROJECT_URL", "")

    def run(self) -> int:
        """Process every commit of the push (or of the backfill range)."""
        token = self.env.get("ISSUE_BOT_TOKEN", "")
        if not self.dry_run and not token:
            print("ISSUE_BOT_TOKEN is not set; skipping.")
            return 0
        head = self.env.get("CI_COMMIT_SHA") or Git.run("rev-parse", "HEAD").strip()
        before = self.env.get("COMMIT_ISSUE_FROM") or self.env.get(
            "CI_COMMIT_BEFORE_SHA", ""
        )
        client = (
            None
            if self.dry_run
            else GitLabClient(
                self.env["CI_API_V4_URL"],
                self.env["CI_PROJECT_ID"],
                token,
            )
        )
        for commit in GitHistory().commits(before, head):
            self._handle(client, commit)
        return 0

    def _handle(self, client: GitLabClient | None, commit: Commit) -> None:
        parsed = CommitConvention.parse(commit.header) or {}
        labels = self.labels(parsed, commit.message)
        issue = parsed.get("issue")
        if client is None:
            print(
                f"would link {commit.short} → "
                f"{'#' + issue if issue else 'new issue'}  labels={labels}"
            )
            return
        iid = int(issue) if issue else self._issue_for(client, commit, labels)
        if not client.issue_exists(iid):
            print(f"skip {commit.short}: issue #{iid} does not exist")
            return
        if not client.note_exists(iid, commit.sha):
            client.add_note(iid, self._note(commit))
        old_assist = [lb for lb in client.labels(iid) if lb.startswith("assist::")]
        new_assist = [lb for lb in labels if lb.startswith("assist::")]
        if set(old_assist) - set(new_assist):
            client.remove_labels(iid, old_assist)
        client.add_labels(iid, labels)
        if self.branch == "develop" or not issue:
            client.close_issue(iid)
        print(f"{commit.short} → #{iid}")

    @staticmethod
    def _issue_for(client: GitLabClient, commit: Commit, labels: list[str]) -> int:
        existing = client.find_issue_by_title(commit.header, exact=True)
        if existing is not None:
            return existing
        return client.create_issue(
            commit.header, f"## Change\n\n{commit.header}\n", labels
        )

    @staticmethod
    def labels(parsed: dict[str, str], message: str) -> list[str]:
        """Labels for one commit's issue."""
        assist = AssistConvention.read(message)
        labels = ["commit", f"assist::{assist.get('level', 'unknown')}"]
        if assist.get("mode") == "agent":
            labels.append("assist::agent")
        if parsed:
            labels += [f"type::{parsed['type']}", f"area::{parsed['area']}"]
            if parsed["breaking"]:
                labels.append("breaking-change")
        return labels

    def _note(self, commit: Commit) -> str:
        link = f"{self.project_url}/-/commit/{commit.sha}"
        level = AssistConvention.read(commit.message).get("level", "unknown")
        return (
            f"Commit [{commit.short}]({link}) on `{self.branch}` by {commit.author} "
            f"(Assist-Level {level})\n\n`{commit.header}`\n\n<!-- {commit.sha} -->"
        )


if __name__ == "__main__":
    sys.exit(CommitIssueBot(dict(os.environ), dry_run="--dry-run" in sys.argv).run())
