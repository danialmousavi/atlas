"""Check commit messages; add the Assist footers and open the GitLab issue.

Usage:
    check_commit_msg.py <message-file>          # git commit-msg hook
    check_commit_msg.py --range <from>..<to>    # CI: every commit in a range
    check_commit_msg.py --pre-push              # pre-push hook (reads git's stdin)

commit-msg hook flow:
  1. No ``Assist-Level`` footer yet: inside a coding agent it is set to 100 /
     agent; otherwise you are asked (terminal) or ``ASSIST_LEVEL`` is used.
  2. No ``#N``: an issue is opened on GitLab with your token (``INSURANCE_GITLAB_TOKEN``
     or the glpat- token git already uses) and `` #N`` is appended.
  3. Everything is checked (see docs/CONTRIBUTING.md).
"""

import os
import subprocess
import sys
from collections.abc import Iterable
from pathlib import Path

from conventions import AiNames, AssistConvention, CommitConvention, IssueConvention
from git_cli import Git, GitNotFoundError
from gitlab_api import GitLabClient, GitLabError, TokenFinder


class AssistFooter:
    """Ask for and write the ``Assist-Level`` / ``Assist-Mode`` footers."""

    TTY = Path("/dev/tty")
    QUESTION = (
        "\nHow much of this commit was written by an AI tool?\n"
        "  0 = none   25 = a little   50 = half   75 = most   100 = all\n"
        "Assist-Level [0/25/50/75/100]: "
    )

    def level_and_mode(self, message: str) -> tuple[str, str] | None:
        """Return (level, mode) to write, or None when it cannot be decided."""
        current = AssistConvention.read(message)
        if AssistConvention.agent_detected():
            return current.get("level", "100"), "agent"
        if "level" in current:
            return current["level"], current.get("mode", "manual")
        level = os.environ.get("ASSIST_LEVEL", "").strip() or self._ask()
        if level not in AssistConvention.LEVELS:
            return None
        return level, "manual"

    def _ask(self) -> str:
        try:
            with (
                self.TTY.open(encoding="utf-8") as tty_in,
                self.TTY.open("w", encoding="utf-8") as tty_out,
            ):
                for _ in range(3):
                    tty_out.write(self.QUESTION)
                    tty_out.flush()
                    answer = tty_in.readline().strip().rstrip("%")
                    if answer in AssistConvention.LEVELS:
                        return answer
                    tty_out.write("Please type one of: 0 25 50 75 100\n")
        except OSError:
            return ""
        return ""

    @staticmethod
    def write(message: str, level: str, mode: str) -> str:
        """Return ``message`` with exactly one pair of Assist footers."""
        keep = [
            ln
            for ln in message.rstrip("\n").splitlines()
            if not ln.startswith(("Assist-Level:", "Assist-Mode:"))
        ]
        while keep and not keep[-1].strip():
            keep.pop()
        footers = [f"Assist-Level: {level}", f"Assist-Mode: {mode}"]
        body = keep[1:]
        has_footer = any(ln.strip() for ln in body if not ln.startswith("#"))
        sep = [] if has_footer else [""]
        return "\n".join([*keep, *sep, *footers]) + "\n"


class IssueOpener:
    """Create the GitLab issue a new commit will reference."""

    def __init__(self, token: str) -> None:
        self.client = GitLabClient.for_repo(token)

    def open_for(self, header: str) -> int:
        """Create (or reuse) the issue titled ``header`` and return its iid."""
        existing = self.client.find_issue_by_title(header, exact=True)
        if existing is not None:
            return existing
        parsed = CommitConvention.parse(header) or {}
        labels = [
            "commit",
            f"type::{parsed.get('type', '')}",
            f"area::{parsed.get('area', '')}",
        ]
        description = (
            f"## Area\n\n{parsed.get('area', '-')}\n\n"
            f"## Type\n\n{parsed.get('type', '-')}\n\n"
            f"## Change\n\n{parsed.get('description', header)}\n"
        )
        return self.client.create_issue(header, description, labels)


class CommitMessageChecker:
    """Run the conventions on one message, a git range or a push."""

    RANGE_ARGC = 2
    ZERO_SHA = "0" * 40
    PUSH_FIELDS = 4  # <local ref> <local sha> <remote ref> <remote sha>

    def check(self, label: str, message: str, history: Iterable[str] = ()) -> bool:
        """Print problems for one message; return True when it is valid."""
        header = message.splitlines()[0] if message.strip() else ""
        errors = CommitConvention.errors(message) or IssueConvention.reuse_errors(
            header,
            history,
        )
        if errors:
            print(f"✗ {label}: {header}")
            for error in errors:
                print(f"    - {error}")
        return not errors

    # ------------------------------------------------------------ commit-msg
    def check_file(self, path: str) -> int:
        """Exit code for the commit-msg hook (may rewrite the message file)."""
        file = Path(path)
        message = file.read_text(encoding="utf-8")
        if CommitConvention.is_skipped(message):
            return 0 if self.check("commit message", message) else 1
        names = AiNames.errors(message, "commit message")
        if names:
            print(f"✗ {names[0]}")
            return 1
        header_errors = CommitConvention.errors(
            message,
            require_issue=False,
            require_assist=False,
        )
        if header_errors:
            self.check("commit message", message)
            return self._fail()
        decided = AssistFooter().level_and_mode(message)
        if decided is None:
            print(
                "✗ Assist-Level missing. Commit from a terminal to be asked, or run\n"
                "    ASSIST_LEVEL=25 git commit ...   (0, 25, 50, 75 or 100)",
            )
            return 1
        message = AssistFooter.write(message, *decided)
        message = self._with_issue(message)
        file.write_text(message, encoding="utf-8")
        history = Git.run("log", "--all", "--no-merges", "--format=%s").splitlines()
        return 0 if self.check("commit message", message, history) else self._fail()

    @staticmethod
    def _fail() -> int:
        print("\nSee docs/CONTRIBUTING.md#commits")
        return 1

    @staticmethod
    def _with_issue(message: str) -> str:
        header, _, rest = message.partition("\n")
        parsed = CommitConvention.parse(header)
        if parsed is None or parsed["issue"]:
            return message
        token = TokenFinder.find()
        if not token:
            print(
                "! no GitLab token: add ' #N' yourself or set "
                "INSURANCE_GITLAB_TOKEN (see README)"
            )
            return message
        try:
            iid = IssueOpener(token).open_for(header)
        except (
            GitLabError,
            GitNotFoundError,
            subprocess.CalledProcessError,
            ValueError,
        ) as exc:
            print(f"✗ could not open the GitLab issue: {exc}")
            return message
        print(f"✓ opened issue #{iid}")
        return f"{header} #{iid}\n{rest}"

    # ----------------------------------------------------------- CI / push
    def check_range(self, rev_range: str) -> int:
        """Exit code for CI: every non-merge commit in ``rev_range``."""
        return self._check_commits(self._messages(rev_range.split()))

    def check_push(self, stdin: Iterable[str]) -> int:
        """pre-push: check the commits that are not on the remote yet.

        Under the pre-commit framework the pushed ref comes in PRE_COMMIT_TO_REF;
        a plain git hook gets git's ``<local ref> <sha> <remote ref> <sha>`` lines.
        """
        to_ref = os.environ.get("PRE_COMMIT_TO_REF", "")
        if to_ref:
            return self._check_commits(self._messages([to_ref, "--not", "--remotes"]))
        commits: list[tuple[str, str, str]] = []
        for line in stdin:
            parts = line.split()
            if len(parts) != self.PUSH_FIELDS or parts[1] == self.ZERO_SHA:
                continue
            commits += self._messages([parts[1], "--not", "--remotes"])
        return self._check_commits(commits)

    def check_shas(self, shas: list[str]) -> int:
        """CI: check exactly these commits (see ci.py)."""
        if not shas:
            print("✓ no new commits")
            return 0
        return self._check_commits(self._messages(["--no-walk=unsorted", *shas]))

    def _check_commits(self, commits: list[tuple[str, str, str]]) -> int:
        history = Git.run("log", "--all", "--no-merges", "--format=%s").splitlines()
        results = []
        for sha, author, message in commits:
            ok = self.check(sha[:8], message, history)
            for error in AiNames.errors(author, "author / committer name"):
                print(f"✗ {sha[:8]}: {error}")
                ok = False
            results.append(ok)
        ok = all(results)
        print(f"{'✓' if ok else '✗'} checked {len(results)} commit(s)")
        return 0 if ok else 1

    @staticmethod
    def _messages(rev_args: list[str]) -> list[tuple[str, str, str]]:
        out = Git.run(
            "log", "--no-merges", "--format=%H%x00%an %ae %cn %ce%x00%B%x01", *rev_args
        )
        found = []
        for entry in out.split("\x01"):
            if entry.strip():
                sha, author, message = entry.strip("\n").split("\x00", 2)
                found.append((sha, author, message))
        return found

    def run(self, argv: list[str]) -> int:
        """Dispatch on CLI arguments."""
        if len(argv) == self.RANGE_ARGC and argv[0] == "--range":
            return self.check_range(argv[1])
        if argv == ["--pre-push"]:
            return self.check_push(
                [] if os.environ.get("PRE_COMMIT_TO_REF") else sys.stdin
            )
        if len(argv) == 1:
            return self.check_file(argv[0])
        print(__doc__)
        return 2


if __name__ == "__main__":
    sys.exit(CommitMessageChecker().run(sys.argv[1:]))
