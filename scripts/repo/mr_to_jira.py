"""One Jira task per merged MR (CI job `commit-issues`, on `develop`).

When an MR is merged, the push to ``develop`` runs this script. It:
  - finds the merged MR of the pushed merge commit,
  - when the MR title or branch names planned tasks (``BE-04``, ``be-04``: a Jira
    label), moves those tasks to Done; otherwise creates a Jira Task
    "<project>: <MR title>" with the MR link and its commits,
  - assigns it to the MR author (``JIRA_USERS`` map, else the same username),
  - moves it to Done and adds it to the board's active sprint (if any),
  - comments the Jira key on the MR.
The label ``gitlab-<project>-mr-<iid>`` makes a re-run skip an MR it already did.

Env (GitLab predefined): CI_API_V4_URL, CI_PROJECT_ID, CI_PROJECT_NAME,
CI_COMMIT_SHA, CI_COMMIT_BRANCH.
Env (CI/CD variables): ISSUE_BOT_TOKEN, JIRA_TOKEN (masked), JIRA_URL, JIRA_PROJECT,
JIRA_RELATED_PROJECT (optional, value of the "Related Project" field),
JIRA_BOARD (optional), JIRA_USERS (optional, ``gitlab_user=jira_user,...``),
JIRA_TASK_CODES (optional, task code prefixes, default ``BE,FE,QT``).
Optional: MR_IID=<n> handles that MR instead of the pushed commit's MR (backfill).

Usage: mr_to_jira.py [--dry-run]
"""

import os
import re
import sys
from typing import Any

from gitlab_api import GitLabClient
from jira_api import JiraClient, JiraError


class MrToJira:
    """Turn the merged MR of this push into a done Jira task."""

    def __init__(self, env: dict[str, str], *, dry_run: bool) -> None:
        self.env = env
        self.dry_run = dry_run
        self.project = env.get("CI_PROJECT_NAME", "repo")
        self.branch = env.get("CI_COMMIT_BRANCH", "develop")

    def run(self) -> int:
        """Handle the MR, or say why there is nothing to do."""
        gitlab_token = self.env.get("ISSUE_BOT_TOKEN", "")
        jira_token = self.env.get("JIRA_TOKEN", "")
        if not gitlab_token or not (jira_token or self.dry_run):
            print("ISSUE_BOT_TOKEN or JIRA_TOKEN is not set; skipping.")
            return 0
        gitlab = GitLabClient(
            self.env["CI_API_V4_URL"], self.env["CI_PROJECT_ID"], gitlab_token
        )
        mr = self._merged_mr(gitlab)
        if mr is None:
            print("No merged MR for this push; nothing to do.")
            return 0
        jira = JiraClient(
            self.env.get("JIRA_URL", ""),
            self.env.get("JIRA_PROJECT", ""),
            jira_token,
            self.env.get("JIRA_RELATED_PROJECT", ""),
        )
        self._handle(gitlab, jira, mr)
        return 0

    def _merged_mr(self, gitlab: GitLabClient) -> dict[str, Any] | None:
        iid = self.env.get("MR_IID")
        if iid:
            return gitlab.call("GET", f"/merge_requests/{iid}")
        sha = self.env.get("CI_COMMIT_SHA", "")
        for mr in gitlab.call("GET", f"/repository/commits/{sha}/merge_requests"):
            if mr["state"] == "merged" and mr["target_branch"] == self.branch:
                return mr
        return None

    def _handle(
        self, gitlab: GitLabClient, jira: JiraClient, mr: dict[str, Any]
    ) -> None:
        label = f"gitlab-{self.project}-mr-{mr['iid']}"
        codes = self.task_codes(mr)
        if self.dry_run:
            print(f"!{mr['iid']}: planned tasks {codes or 'none'}, label={label}")
            return
        existing = jira.find_by_label(label)
        if existing:
            print(f"!{mr['iid']} already has Jira task {existing}; skipping.")
            return
        keys = [key for code in codes if (key := jira.find_by_label(code))]
        if not keys:
            keys = [self._create(gitlab, jira, mr, label)]
        for key in keys:
            self._finish(jira, mr, key, label)
        jira_url = self.env.get("JIRA_URL", "").rstrip("/")
        links = ", ".join(f"[{key}]({jira_url}/browse/{key})" for key in keys)
        gitlab.call(
            "POST", f"/merge_requests/{mr['iid']}/notes", {"body": f"Jira: {links}"}
        )
        print(f"!{mr['iid']} → {', '.join(keys)}")

    def task_codes(self, mr: dict[str, Any]) -> list[str]:
        """Planned task codes (BE-04 ...) named in the MR title or branch."""
        prefixes = self.env.get("JIRA_TASK_CODES", "") or "BE,FE,QT"
        names = "|".join(re.escape(p.strip()) for p in prefixes.split(",") if p)
        pattern = re.compile(rf"\b({names})-(\d+)\b", re.IGNORECASE)
        text = f"{mr['title']} {mr.get('source_branch', '')}"
        found = [f"{p.upper()}-{n}" for p, n in pattern.findall(text)]
        return list(dict.fromkeys(found))

    def _create(
        self, gitlab: GitLabClient, jira: JiraClient, mr: dict[str, Any], label: str
    ) -> str:
        commits = gitlab.call(
            "GET", f"/merge_requests/{mr['iid']}/commits?per_page=100"
        )
        return jira.create_task(
            f"{self.project}: {mr['title']}",
            self.description(mr, commits),
            [self.project, "gitlab-mr", label],
            self._assignee(jira, mr),
        )

    def _finish(
        self, jira: JiraClient, mr: dict[str, Any], key: str, label: str
    ) -> None:
        jira.add_labels(key, ["gitlab-mr", label])
        jira.add_link(key, mr["web_url"], f"{self.project} !{mr['iid']}: {mr['title']}")
        jira.move_to_done(key)
        board = self.env.get("JIRA_BOARD", "")
        if board:
            # the sprint is extra: a moved or private board must not fail the job
            try:
                jira.add_to_active_sprint(board, key)
            except JiraError as exc:
                print(f"WARNING: {key} not added to a sprint of board {board}: {exc}")

    def _assignee(self, jira: JiraClient, mr: dict[str, Any]) -> str | None:
        username = mr["author"]["username"]
        mapping = {}
        for pair in self.env.get("JIRA_USERS", "").split(","):
            gitlab_user, _, jira_user = pair.partition("=")
            if gitlab_user.strip() and jira_user.strip():
                mapping[gitlab_user.strip()] = jira_user.strip()
        candidate = mapping.get(username, username)
        return candidate if jira.user_exists(candidate) else None

    def description(self, mr: dict[str, Any], commits: list[dict[str, Any]]) -> str:
        """Jira wiki-markup body: MR link, author, commits."""
        author = mr["author"]
        link = f"[!{mr['iid']} {mr['title']}|{mr['web_url']}]"
        lines = [
            f"Merged into {mr['target_branch']}: {link}",
            f"Author: {author['name']} ({author['username']})",
            f"Merged at: {mr.get('merged_at') or '-'}",
            "",
            f"h3. Commits ({len(commits)})",
        ]
        lines += [
            f"* [{c['short_id']}|{c['web_url']}] {c['title']}"
            for c in reversed(commits)
        ]
        return "\n".join(lines)


if __name__ == "__main__":
    sys.exit(MrToJira(dict(os.environ), dry_run="--dry-run" in sys.argv).run())
