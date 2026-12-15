"""AI-assist report: how much of each developer's work an AI tool wrote.

Reads the ``Assist-Level`` / ``Assist-Mode`` footers of every non-merge commit.

Usage:
    assist_report.py                      # all history of HEAD, printed as a table
    assist_report.py --since 2026-11-01   # only commits after a date
    assist_report.py --rev origin/develop # another branch
    assist_report.py --issue              # CI: also write the table into the
                                          # issue "Assist report" (ISSUE_BOT_TOKEN)

Columns: commits, lines changed, average level (by commits), weighted level
(by lines changed: the share of changed lines an AI wrote), agent commits,
commits without the footer.
"""

import argparse
import os
import sys
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

from conventions import AssistConvention, CommitConvention
from git_cli import Git
from gitlab_api import GitLabClient


@dataclass
class DevStats:
    """Totals for one author."""

    commits: int = 0
    lines: int = 0
    level_sum: int = 0
    weighted_sum: int = 0
    rated: int = 0
    rated_lines: int = 0
    agent: int = 0
    missing: int = 0
    levels: dict[str, int] = field(default_factory=dict)

    @property
    def avg(self) -> str:
        """Average level over commits that have the footer."""
        return f"{self.level_sum / self.rated:.0f}%" if self.rated else "-"

    @property
    def weighted(self) -> str:
        """Level weighted by lines changed."""
        return (
            f"{self.weighted_sum / self.rated_lines:.0f}%" if self.rated_lines else "-"
        )


class AssistReport:
    """Collect per-author stats from git and render them as markdown."""

    TITLE = "Assist report"

    def collect(self, rev: str, since: str) -> dict[str, DevStats]:
        """Per-author stats for ``rev`` (optionally since a date)."""
        args = [
            "log",
            "--no-merges",
            "--format=%x01%ae%x00%an%x00%B%x00",
            "--numstat",
            rev,
        ]
        if since:
            args.insert(2, f"--since={since}")
        stats: dict[str, DevStats] = {}
        for chunk in Git.run(*args).split("\x01"):
            if not chunk.strip():
                continue
            email, name, message, numstat = chunk.split("\x00", 3)
            if CommitConvention.is_skipped(message):
                continue
            dev = stats.setdefault(f"{name} <{email}>", DevStats())
            lines = self._lines(numstat)
            dev.commits += 1
            dev.lines += lines
            assist = AssistConvention.read(message)
            level = assist.get("level")
            if level is None:
                dev.missing += 1
                continue
            dev.rated += 1
            dev.rated_lines += lines
            dev.level_sum += int(level)
            dev.weighted_sum += int(level) * lines
            dev.levels[level] = dev.levels.get(level, 0) + 1
            if assist.get("mode") == "agent":
                dev.agent += 1
        return stats

    @staticmethod
    def _lines(numstat: str) -> int:
        total = 0
        for row in numstat.strip().splitlines():
            added, deleted, *_ = row.split("\t")
            if added.isdigit() and deleted.isdigit():
                total += int(added) + int(deleted)
        return total

    def markdown(self, stats: dict[str, DevStats], rev: str, since: str) -> str:
        """Render the table."""
        now = datetime.now(UTC).strftime("%Y-%m-%d %H:%M UTC")
        scope = f"`{rev}`" + (f" since {since}" if since else "")
        rows = [
            f"AI-assist per developer for {scope} (updated {now}).",
            "",
            (
                "| Developer | Commits | Lines | Avg level | Weighted by lines "
                "| 0/25/50/75/100 | Agent commits | No footer |"
            ),
            "|---|---:|---:|---:|---:|---|---:|---:|",
        ]
        for dev, s in sorted(stats.items(), key=lambda kv: -kv[1].commits):
            spread = "/".join(
                str(s.levels.get(lv, 0)) for lv in AssistConvention.LEVELS
            )
            rows.append(
                f"| {dev} | {s.commits} | {s.lines} | {s.avg} | {s.weighted} "
                f"| {spread} | {s.agent} | {s.missing} |",
            )
        rows += [
            "",
            (
                "Assist-Level is reported by the developer at commit time "
                "(the hook asks); Assist-Mode agent is set automatically when a "
                "coding agent runs `git commit`."
            ),
        ]
        return "\n".join(rows) + "\n"

    def publish(self, body: str) -> None:
        """Write the table into the pinned-style issue 'Assist report'."""
        token = os.environ.get("ISSUE_BOT_TOKEN", "")
        if not token:
            print("ISSUE_BOT_TOKEN is not set; not updating the issue.")
            return
        client = GitLabClient(
            os.environ["CI_API_V4_URL"], os.environ["CI_PROJECT_ID"], token
        )
        iid = client.find_issue_by_title(self.TITLE, exact=True)
        if iid is None:
            iid = client.create_issue(self.TITLE, body, ["report"])
        else:
            client.update_issue(iid, description=body)
        print(f"updated issue #{iid} ({self.TITLE})")

    def run(self, argv: list[str]) -> int:
        """CLI entry point."""
        parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
        parser.add_argument("--rev", default="HEAD")
        parser.add_argument("--since", default="")
        parser.add_argument("--issue", action="store_true")
        parser.add_argument("--out", default="")
        args = parser.parse_args(argv)
        body = self.markdown(self.collect(args.rev, args.since), args.rev, args.since)
        print(body)
        if args.out:
            Path(args.out).write_text(body, encoding="utf-8")
        if args.issue:
            self.publish(body)
        return 0


if __name__ == "__main__":
    sys.exit(AssistReport().run(sys.argv[1:]))
