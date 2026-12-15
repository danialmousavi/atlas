"""CI enforcement: every new commit must pass what the local hooks check.

Developers can skip local hooks (``--no-verify``, ``SKIP=...``, deleting the
hook). CI does not trust them: it re-runs the checks on each new commit, one
by one, so a commit that would fail the hooks fails the pipeline, and a red
pipeline cannot be merged.

Usage (run from the project checkout, scripts from the repo-kit checkout):
    ci.py commits      # print the new commits (oldest first)
    ci.py pre-commit   # re-run every pre-commit hook on each new commit
    ci.py messages     # commit message / Assist footer / AI-name rules per commit
    ci.py guard        # only Maintainers may change hook, lint and CI files
    ci.py batch        # at least one commit per 2 changed files (small commits;
                       # assets and lock files are not counted)

New commits = reachable from CI_COMMIT_SHA but not from master / stage /
develop / base/* on origin (those only move through checked MRs).

Env: CI_COMMIT_SHA, CI_PROJECT_ID, CI_API_V4_URL, CI_PIPELINE_SOURCE,
CI_MERGE_REQUEST_IID, GITLAB_USER_ID, ISSUE_BOT_TOKEN (guard: reads roles),
KIT_DIR (repo-kit checkout: kit.json with protected_paths).
"""

import fnmatch
import json
import math
import os
import subprocess
import sys
from http import HTTPStatus
from pathlib import Path

from check_commit_msg import CommitMessageChecker
from git_cli import Git
from gitlab_api import GitLabClient, GitLabError

MAINTAINER = 40
BASE_REFSPECS = (
    "+refs/heads/master:refs/remotes/origin/master",
    "+refs/heads/stage:refs/remotes/origin/stage",
    "+refs/heads/develop:refs/remotes/origin/develop",
    "+refs/heads/base/*:refs/remotes/origin/base/*",
)


class NewCommits:
    """The commits this pipeline brings that no protected branch has yet."""

    def __init__(self, head: str) -> None:
        self.head = head

    def shas(self) -> list[str]:
        """Non-merge commits, oldest first."""
        subprocess.run(
            ["git", "fetch", "-q", "origin", *BASE_REFSPECS],
            check=False,
        )
        bases = [
            ref
            for ref in Git.run(
                "for-each-ref", "--format=%(refname)", "refs/remotes/origin/"
            ).split()
            if ref.split("refs/remotes/origin/", 1)[1] in {"master", "stage", "develop"}
            or ref.startswith("refs/remotes/origin/base/")
        ]
        out = Git.run(
            "rev-list", "--reverse", "--no-merges", self.head, "--not", *bases
        )
        return out.split()

    @staticmethod
    def files(shas: list[str]) -> list[str]:
        """Every path any of the commits touched."""
        if not shas:
            return []
        out = Git.run("show", "--no-renames", "--name-only", "--format=", *shas)
        return sorted({line for line in out.splitlines() if line.strip()})


class PreCommitReplay:
    """Check out each new commit and run the pre-commit hooks on what it changed."""

    def run(self, shas: list[str]) -> int:
        """0 when every commit passes."""
        if not shas:
            print("✓ no new commits")
            return 0
        env = {k: v for k, v in os.environ.items() if k != "SKIP"}  # no skipping in CI
        if not self._install(env):
            print("✗ could not download the hook tools (network); retry the job")
            return 1
        failed = []
        for sha in shas:
            subject = Git.run("log", "-1", "--format=%h %s", sha).strip()
            print(f"\n=== {subject}", flush=True)
            subprocess.run(["git", "checkout", "-q", "--detach", sha], check=True)
            result = self._run_hooks(sha, env)
            subprocess.run(["git", "checkout", "-q", "--", "."], check=False)
            # keep .cache/ (the pre-commit hook environments) between commits
            subprocess.run(["git", "clean", "-qfd", "-e", ".cache/"], check=False)
            if result:
                failed.append(subject)
        subprocess.run(["git", "checkout", "-q", "--detach", self_head()], check=False)
        if failed:
            print("\n✗ these commits do not pass pre-commit (were the hooks skipped?):")
            for subject in failed:
                print(f"    {subject}")
            print(
                "\nFix: run `pre-commit run --all-files`, then rewrite the commits "
                "(git rebase -i develop, edit them) and push again.",
            )
            return 1
        print(f"\n✓ {len(shas)} commit(s) pass pre-commit")
        return 0

    INSTALL_TRIES = 3
    INSTALL_TIMEOUT = 300  # seconds per try; a stalled download must not hang the job
    RUN_TIMEOUT = 300  # seconds per commit

    def _install(self, env: dict[str, str]) -> bool:
        """Download the hook tools once (cached in .cache/pre-commit)."""
        for attempt in range(1, self.INSTALL_TRIES + 1):
            print(f"… installing hook tools (try {attempt})", flush=True)
            try:
                done = subprocess.run(
                    ["pre-commit", "install-hooks"],
                    env=env,
                    timeout=self.INSTALL_TIMEOUT,
                    check=False,
                )
            except subprocess.TimeoutExpired:
                print("  timed out")
                continue
            if done.returncode == 0:
                return True
        return False

    def _run_hooks(self, sha: str, env: dict[str, str]) -> int:
        """Run the pre-commit stage on the files ``sha`` changed (exit code)."""
        try:
            return subprocess.run(
                [
                    "pre-commit",
                    "run",
                    "--from-ref",
                    f"{sha}^",
                    "--to-ref",
                    sha,
                    "--hook-stage",
                    "pre-commit",
                    "--show-diff-on-failure",
                    "--color",
                    "always",
                ],
                env=env,
                timeout=self.RUN_TIMEOUT,
                check=False,
            ).returncode
        except subprocess.TimeoutExpired:
            print(f"✗ hooks took longer than {self.RUN_TIMEOUT}s")
            return 1


class KitGuard:
    """Hook, lint and CI config may change only by a Maintainer's push / MR."""

    def __init__(self, env: dict[str, str]) -> None:
        self.env = env
        kit = Path(env.get("KIT_DIR", Path(__file__).parent.parent)) / "kit.json"
        self.patterns: list[str] = json.loads(kit.read_text())["protected_paths"]

    def touched(self, files: list[str]) -> list[str]:
        """Protected files among ``files``."""
        return [f for f in files if any(fnmatch.fnmatch(f, p) for p in self.patterns)]

    def run(self, shas: list[str]) -> int:
        """0 when no protected file changed, or the actor is a Maintainer."""
        hits = self.touched(NewCommits.files(shas))
        if not hits:
            print("✓ no protected files changed")
            return 0
        print("Protected files changed:\n  " + "\n  ".join(hits))
        try:
            who, level = self._actor_level()
        except (GitLabError, KeyError, ValueError) as exc:
            print(f"✗ cannot check the author's role: {exc}")
            return 1
        if level >= MAINTAINER:
            print(f"✓ {who} is a Maintainer: allowed")
            return 0
        print(
            f"✗ {who} is not a Maintainer. Hook, lint and CI config are changed only "
            "by Maintainers (ask in the MR, or change it in insurance/repo-kit).",
        )
        return 1

    def _actor_level(self) -> tuple[str, int]:
        client = GitLabClient(
            self.env["CI_API_V4_URL"],
            self.env["CI_PROJECT_ID"],
            self.env["ISSUE_BOT_TOKEN"],
        )
        if self.env.get("CI_PIPELINE_SOURCE") == "merge_request_event":
            mr = client.call(
                "GET", f"/merge_requests/{self.env['CI_MERGE_REQUEST_IID']}"
            )
            user_id, who = mr["author"]["id"], mr["author"]["username"]
        else:
            user_id, who = (
                int(self.env["GITLAB_USER_ID"]),
                self.env.get("GITLAB_USER_LOGIN", "?"),
            )
        try:
            member = client.call("GET", f"/members/all/{user_id}")
        except GitLabError as exc:
            if exc.status == HTTPStatus.NOT_FOUND:  # not a member at all
                return who, 0
            raise
        return who, int(member["access_level"])


class CommitBatch:
    """Small commits: at least one commit per ``FILES_PER_COMMIT`` changed files.

    Assets (images, fonts, media) and lock files are not counted: nobody reviews
    them line by line, and splitting them only adds empty commits.
    """

    FILES_PER_COMMIT = 2
    ASSET_SUFFIXES = frozenset(
        {
            ".png",
            ".jpg",
            ".jpeg",
            ".gif",
            ".webp",
            ".avif",
            ".svg",
            ".ico",
            ".ttf",
            ".otf",
            ".woff",
            ".woff2",
            ".eot",
            ".mp4",
            ".webm",
            ".mp3",
            ".pdf",
        }
    )
    LOCK_FILES = frozenset(
        {
            "package-lock.json",
            "pnpm-lock.yaml",
            "yarn.lock",
            "poetry.lock",
            "uv.lock",
        }
    )

    @classmethod
    def counted(cls, files: list[str]) -> list[str]:
        """The files that need their own commits (no assets, no lock files)."""
        return [
            f
            for f in files
            if Path(f).suffix.lower() not in cls.ASSET_SUFFIXES
            and Path(f).name not in cls.LOCK_FILES
        ]

    def run(self, shas: list[str]) -> int:
        """0 when there are enough commits for the files they change."""
        all_files = NewCommits.files(shas)
        files = self.counted(all_files)
        skipped = len(all_files) - len(files)
        note = f" ({skipped} asset/lock file(s) not counted)" if skipped else ""
        need = math.ceil(len(files) / self.FILES_PER_COMMIT)
        if len(shas) >= need:
            print(f"✓ {len(shas)} commit(s) for {len(files)} changed file(s){note}")
            return 0
        print(
            f"✗ {len(files)} changed files{note} need at least {need} commits, "
            f"found {len(shas)}.\n"
            "Fix: split the work into small commits, one logical change each "
            "(a feature, its tests and its docs apart). Reset and commit again: "
            "git reset --soft develop, then git add <files> and git commit per change."
        )
        return 1


def self_head() -> str:
    """The pipeline commit."""
    return os.environ.get("CI_COMMIT_SHA") or "HEAD"


def main(argv: list[str]) -> int:
    """Dispatch."""
    if len(argv) != 1 or argv[0] not in {
        "commits",
        "pre-commit",
        "messages",
        "guard",
        "batch",
    }:
        print(__doc__)
        return 2
    shas = NewCommits(self_head()).shas()
    print(f"{len(shas)} new commit(s)")
    if argv[0] == "commits":
        print("\n".join(shas))
        return 0
    if argv[0] == "pre-commit":
        return PreCommitReplay().run(shas)
    if argv[0] == "messages":
        return CommitMessageChecker().check_shas(shas)
    if argv[0] == "batch":
        return CommitBatch().run(shas)
    return KitGuard(dict(os.environ)).run(shas)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
