"""Semantic versioning: tag a release candidate on stage, a release on master.

The commit types since the newest ``vX.Y.Z`` tag decide the next version:

* a breaking change (``feat!:``, ``fix!:``) bumps MAJOR (MINOR while MAJOR is 0),
* ``feat`` bumps MINOR,
* anything else bumps PATCH.

On ``stage`` the job tags ``X.Y.Z-rc.N`` (N counts up per candidate); on ``master``
it tags ``vX.Y.Z``. Each tag gets a GitLab release whose notes list the commits by
type. The tag starts a tag pipeline, which builds the ``<app>:<tag>`` image.

Run again on the same commit: nothing happens, the commit already has its tag.

Env: RELEASE_TOKEN (group token, Maintainer, api: protected tags need Maintainer),
CI_API_V4_URL, CI_PROJECT_ID, CI_COMMIT_SHA, CI_COMMIT_BRANCH.

Usage: release.py [--dry-run] [--branch stage|master]
"""

import argparse
import os
import re
import sys
from dataclasses import dataclass

from conventions import CommitConvention
from git_cli import Git
from gitlab_api import GitLabClient, GitLabError

RELEASE_TAG = re.compile(r"^v(\d+)\.(\d+)\.(\d+)$")
CANDIDATE_TAG = re.compile(r"^\d+\.\d+\.\d+-rc\.\d+$")
FIELD = "\x1f"


@dataclass(frozen=True, slots=True, order=True)
class Version:
    """MAJOR.MINOR.PATCH."""

    major: int
    minor: int
    patch: int

    def __str__(self) -> str:
        return f"{self.major}.{self.minor}.{self.patch}"

    @classmethod
    def parse_tag(cls, tag: str) -> "Version | None":
        """``v1.2.3`` -> Version(1, 2, 3); anything else -> None."""
        match = RELEASE_TAG.match(tag)
        return cls(*map(int, match.groups())) if match else None

    def bump(self, part: str) -> "Version":
        """The next version for ``part`` (major, minor or patch)."""
        if part == "major":
            if self.major == 0:
                return Version(0, self.minor + 1, 0)
            return Version(self.major + 1, 0, 0)
        if part == "minor":
            return Version(self.major, self.minor + 1, 0)
        return Version(self.major, self.minor, self.patch + 1)


@dataclass(frozen=True, slots=True)
class Change:
    """One conventional commit."""

    type: str
    breaking: bool
    slug: str
    issue: str

    @classmethod
    def parse(cls, subject: str) -> "Change | None":
        """A commit subject, or None for merge commits and other free text."""
        match = CommitConvention.HEADER_RE.match(subject)
        if not match:
            return None
        return cls(
            type=match["type"],
            breaking=bool(match["breaking"]),
            slug=match["slug"],
            issue=match["issue"] or "",
        )

    def line(self) -> str:
        """Release-note line."""
        return f"- {self.slug}" + (f" #{self.issue}" if self.issue else "")


class ReleasePlan:
    """What to tag, from the commits since the last release."""

    SECTIONS = (
        ("Breaking changes", lambda c: c.breaking),
        ("Features", lambda c: c.type == "feat"),
        ("Fixes", lambda c: c.type in {"fix", "security", "perf"}),
        ("Other", lambda _c: True),
    )

    def __init__(self, last: Version | None, changes: list[Change]) -> None:
        self.last = last
        self.changes = changes

    @property
    def part(self) -> str:
        """Which part to bump."""
        if any(c.breaking for c in self.changes):
            return "major"
        if any(c.type == "feat" for c in self.changes):
            return "minor"
        return "patch"

    @property
    def version(self) -> Version:
        """The next release version."""
        return (self.last or Version(0, 0, 0)).bump(self.part)

    def notes(self) -> str:
        """Markdown release notes, one section per kind of change."""
        left = list(self.changes)
        out = [f"Changes since v{self.last}." if self.last else "First release."]
        for title, wanted in self.SECTIONS:
            picked = [c for c in left if wanted(c)]
            left = [c for c in left if c not in picked]
            if picked:
                out += ["", f"### {title}", *(c.line() for c in picked)]
        return "\n".join(out) + "\n"


class Repo:
    """The git facts the plan needs."""

    @staticmethod
    def tags() -> list[str]:
        """Every tag (fetched from origin first, so CI sees all of them)."""
        Git.run("fetch", "--quiet", "--tags", "--force", "origin")
        return Git.run("tag", "--list").split()

    @staticmethod
    def tags_at(rev: str) -> list[str]:
        """Tags on exactly this commit."""
        return Git.run("tag", "--points-at", rev).split()

    @staticmethod
    def subjects(since: str, rev: str) -> list[str]:
        """Subjects of the non-merge commits in ``rev`` but not in ``since``."""
        span = f"{since}..{rev}" if since else rev
        out = Git.run("log", "--no-merges", f"--format=%s{FIELD}", span)
        return [s.strip() for s in out.split(FIELD) if s.strip()]


def last_release(tags: list[str]) -> Version | None:
    """Newest ``vX.Y.Z`` tag, or None before the first release."""
    found = [v for v in map(Version.parse_tag, tags) if v]
    return max(found) if found else None


def next_candidate(version: Version, tags: list[str]) -> str:
    """``X.Y.Z-rc.N`` with N one past the newest candidate of that version."""
    rc = re.compile(rf"^{re.escape(str(version))}-rc\.(\d+)$")
    numbers = [int(m[1]) for m in map(rc.match, tags) if m]
    return f"{version}-rc.{max(numbers, default=0) + 1}"


def plan_tag(branch: str, rev: str) -> tuple[str, str] | None:
    """(tag, notes) for ``rev`` on ``branch``, or None when nothing to do."""
    tags = Repo.tags()
    mine = RELEASE_TAG if branch == "master" else CANDIDATE_TAG
    done = [t for t in Repo.tags_at(rev) if mine.match(t)]
    if done:
        print(f"{rev[:8]} is already tagged {' '.join(done)}; nothing to do")
        return None
    last = last_release(tags)
    since = f"v{last}" if last else ""
    changes = [c for c in map(Change.parse, Repo.subjects(since, rev)) if c]
    if not changes:
        print(f"no new commits since {since or 'the start'}; nothing to release")
        return None
    plan = ReleasePlan(last, changes)
    tag = (
        f"v{plan.version}" if branch == "master" else next_candidate(plan.version, tags)
    )
    return tag, plan.notes()


def main(argv: list[str]) -> int:
    """CLI entry point."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--branch", default=os.environ.get("CI_COMMIT_BRANCH", ""))
    args = parser.parse_args(argv)
    if args.branch not in {"stage", "master"}:
        print(f"releases are cut on stage or master, not {args.branch!r}")
        return 1
    rev = os.environ.get("CI_COMMIT_SHA") or Git.run("rev-parse", "HEAD").strip()
    planned = plan_tag(args.branch, rev)
    if planned is None:
        return 0
    tag, notes = planned
    print(f"==> {tag} on {args.branch} ({rev[:8]})\n\n{notes}")
    if args.dry_run:
        return 0
    token = os.environ.get("RELEASE_TOKEN", "")
    if not token:
        print("✗ RELEASE_TOKEN is not set (group token, Maintainer, api)")
        return 1
    client = GitLabClient(
        os.environ["CI_API_V4_URL"], os.environ["CI_PROJECT_ID"], token
    )
    try:
        client.call(
            "POST",
            "/releases",
            {"tag_name": tag, "ref": rev, "name": tag, "description": notes},
        )
    except GitLabError as exc:
        print(f"✗ could not create release {tag}: {exc}")
        return 1
    print(f"✓ tagged {tag}; the tag pipeline builds the image")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
