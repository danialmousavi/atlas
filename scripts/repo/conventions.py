"""Single source of truth for branch, commit, tag and AI-assist rules.

Used by the git hooks (.githooks/) and by CI, so a rule changes in one place.
Per-repo values (project name, GitLab API) live in scripts/repo/repo.json
(or the file named by REPO_JSON).
Standard library only, Python 3.10+.
"""

import json
import os
import re
from collections.abc import Iterable
from pathlib import Path

# CI runs these checks from the central repo-kit copy; REPO_JSON names the repo's file.
REPO_JSON = Path(os.environ.get("REPO_JSON") or Path(__file__).with_name("repo.json"))
REPO = json.loads(REPO_JSON.read_text(encoding="utf-8"))

# Any kebab word is a valid area for now; lock a list in repo.json ("areas") later.
AREAS: tuple[str, ...] = tuple(REPO.get("areas", ()))
AREA_RE = "|".join(AREAS) if AREAS else "[a-z0-9]+"
PROTECTED_BRANCHES = ("master", "stage", "develop")


class AiNames:
    """No AI tool / vendor names in commit messages, branch names or authors.

    The ``Assist-Level`` footer is how AI use is recorded instead.
    """

    PATTERN = re.compile(
        r"\b(claude|anthropic|openai|chat-?gpt|gpt-?\d\w*|copilot|gemini|cursor|"
        r"codex|llm|windsurf|codeium|tabnine|aider|deepseek|qwen|mistral|llama|"
        r"grok|perplexity|devin|co-authored-by|generated with|ai-generated)\b",
        re.IGNORECASE,
    )

    @classmethod
    def found(cls, text: str) -> list[str]:
        """Sorted, lower-cased list of the names found in ``text``."""
        return sorted({m.lower() for m in cls.PATTERN.findall(text)})

    @classmethod
    def errors(cls, text: str, where: str) -> list[str]:
        """One error naming every hit, or an empty list."""
        hits = cls.found(text)
        if not hits:
            return []
        return [f"no AI tool names in the {where}: {', '.join(hits)}"]


class AssistConvention:
    """How much of a commit an AI tool wrote, as commit footers.

    ``Assist-Level: 0|25|50|75|100``  percent of the change written by AI.
    ``Assist-Mode: manual|agent``     ``agent`` = an AI agent ran ``git commit``.
    """

    LEVELS = ("0", "25", "50", "75", "100")
    LEVEL_RE = re.compile(r"^Assist-Level: (0|25|50|75|100)$")
    MODE_RE = re.compile(r"^Assist-Mode: (manual|agent)$")
    # Environment variables that coding agents set in the shell they run git from.
    AGENT_ENV = (
        "CLAUDECODE",
        "CLAUDE_CODE_ENTRYPOINT",
        "CURSOR_AGENT",
        "CURSOR_TRACE_ID",
        "CODEX_SANDBOX",
        "CODEX_SANDBOX_NETWORK_DISABLED",
        "GEMINI_CLI",
        "OPENCODE",
        "AIDER_MODEL",
        "REPL_ID",
    )

    @classmethod
    def agent_detected(cls, env: dict[str, str] | None = None) -> bool:
        """True when the commit is made from inside a known coding agent."""
        env = dict(os.environ) if env is None else env
        return any(env.get(name) for name in cls.AGENT_ENV)

    @classmethod
    def read(cls, message: str) -> dict[str, str]:
        """Read ``{"level": "50", "mode": "manual"}`` from the footers."""
        out: dict[str, str] = {}
        for raw in message.splitlines():
            line = raw.strip()
            if m := cls.LEVEL_RE.match(line):
                out["level"] = m[1]
            elif m := cls.MODE_RE.match(line):
                out["mode"] = m[1]
        return out


class CommitConvention:
    """``type: <project>-<area>-<kebab-words> #<issue>`` + Assist footers.

    Example::

        feat: atlas-auth-add-otp-login #12

        Assist-Level: 25
        Assist-Mode: manual
    """

    PROJECT: str = REPO["project"]
    TYPES = (
        "feat",
        "fix",
        "refactor",
        "perf",
        "test",
        "docs",
        "style",
        "build",
        "ci",
        "chore",
        "deps",
        "security",
        "revert",
    )
    HEADER_MAX = 100
    MIN_WORDS = 2
    MIN_SLUG_PARTS = 2  # project + area
    HEADER_RE = re.compile(
        r"^(?P<type>[a-z]+)(?P<breaking>!)?: "
        r"(?P<slug>[a-z0-9]+(?:-[a-z0-9]+)*)"
        r"(?: #(?P<issue>\d+))?$",
    )
    HEADER_HINT = (
        f"header must be 'type: {PROJECT}-<area>-<words> #<issue>', "
        f"e.g. 'feat: {PROJECT}-auth-add-otp-login #12'"
    )
    FOOTER_RES = (
        re.compile(r"^BREAKING CHANGE: .{8,}$"),
        AssistConvention.LEVEL_RE,
        AssistConvention.MODE_RE,
    )
    SKIP_PREFIXES = ("Merge ", 'Revert "', "fixup! ", "squash! ")

    @classmethod
    def parse(cls, header: str) -> dict[str, str] | None:
        """Split a valid-shaped header into type, area, words and issue."""
        match = cls.HEADER_RE.match(header)
        if not match:
            return None
        parts = match["slug"].split("-")
        if parts[0] != cls.PROJECT or len(parts) < cls.MIN_SLUG_PARTS:
            return None
        return {
            "type": match["type"],
            "breaking": match["breaking"] or "",
            "area": parts[1],
            "description": " ".join(parts[2:]),
            "issue": match["issue"] or "",
        }

    @classmethod
    def is_skipped(cls, message: str) -> bool:
        """Merge / revert / fixup commits made by git itself."""
        return message.lstrip().startswith(cls.SKIP_PREFIXES)

    @classmethod
    def errors(
        cls,
        message: str,
        *,
        require_issue: bool = True,
        require_assist: bool = True,
    ) -> list[str]:
        """Return every rule the message breaks (empty list = valid)."""
        lines = [ln for ln in message.splitlines() if not ln.startswith("#")]
        while lines and not lines[-1].strip():
            lines.pop()
        if not lines:
            return ["empty commit message"]
        names = AiNames.errors("\n".join(lines), "commit message")
        if lines[0].startswith(cls.SKIP_PREFIXES):
            return names
        errors = cls._header_errors(lines[0], require_issue=require_issue)
        errors += cls._body_errors(lines)
        if require_assist and "level" not in AssistConvention.read(message):
            errors.append(
                "add the footer 'Assist-Level: 0|25|50|75|100' "
                "(the commit-msg hook asks for it)",
            )
        return errors + names

    @classmethod
    def _header_errors(cls, header: str, *, require_issue: bool) -> list[str]:
        parsed = cls.parse(header)
        if parsed is None:
            return [cls.HEADER_HINT]
        errors: list[str] = []
        if len(header) > cls.HEADER_MAX:
            errors.append(f"header is {len(header)} chars, max {cls.HEADER_MAX}")
        if parsed["type"] not in cls.TYPES:
            errors.append(f"type '{parsed['type']}' not in: {', '.join(cls.TYPES)}")
        if AREAS and parsed["area"] not in AREAS:
            errors.append(f"area '{parsed['area']}' not in: {', '.join(AREAS)}")
        if len(parsed["description"].split()) < cls.MIN_WORDS:
            errors.append("describe the change in at least 2 words after the area")
        if require_issue and not parsed["issue"]:
            errors.append("end with the issue number, e.g. ' #12'")
        return errors

    @classmethod
    def _body_errors(cls, lines: list[str]) -> list[str]:
        """One header line; only footers below it (details go in the issue)."""
        extra = [ln.strip() for ln in lines[1:] if ln.strip()]
        if not extra:
            return []
        if lines[1].strip():
            return ["leave one blank line between the header and the footers"]
        return [
            f"no commit body; put details in the issue (got: {ln[:40]!r})"
            for ln in extra
            if not any(rx.match(ln) for rx in cls.FOOTER_RES)
        ]


class IssueConvention:
    """One change, one issue: a ``#N`` belongs to exactly one commit header."""

    @staticmethod
    def issue_of(header: str) -> str:
        """Return the ``#N`` number of a header, or ``""``."""
        parsed = CommitConvention.parse(header)
        return parsed["issue"] if parsed else ""

    @classmethod
    def reuse_errors(cls, header: str, history: Iterable[str]) -> list[str]:
        """Error when another header in ``history`` already uses the same #N."""
        issue = cls.issue_of(header)
        if not issue:
            return []
        others = sorted(
            {h for h in history if h != header and cls.issue_of(h) == issue}
        )
        if not others:
            return []
        return [
            (
                f"issue #{issue} already belongs to '{others[0]}'; leave '#N' out "
                "so the hook opens a new issue for this commit"
            ),
        ]


class BranchConvention:
    """master | stage | develop | base/<area> | <type>/<area>/<kebab-desc>."""

    WORK_TYPES = ("feature", "bugfix", "hotfix", "debug")
    MAX_LENGTH = 60
    PATTERN = re.compile(
        rf"^(?:(?:{'|'.join(PROTECTED_BRANCHES)})"
        rf"|base/(?:{AREA_RE})"
        rf"|(?:{'|'.join(WORK_TYPES)})/(?:{AREA_RE})/[a-z0-9]+(?:-[a-z0-9]+){{0,7}})$",
    )

    @classmethod
    def errors(cls, branch: str) -> list[str]:
        """Return why the branch name is invalid (empty list = valid)."""
        errors = AiNames.errors(branch, "branch name")
        if len(branch) > cls.MAX_LENGTH:
            errors.append(f"branch name longer than {cls.MAX_LENGTH} chars")
        elif not cls.PATTERN.match(branch):
            errors.append(
                "branch must be master | stage | develop | base/<area> | "
                "{feature,bugfix,hotfix,debug}/<area>/<kebab-description>, "
                "e.g. feature/auth/otp-login",
            )
        return errors


class TagConvention:
    """Releases are vX.Y.Z (on master); candidates are X.Y.Z-rc.N (on stage)."""

    RELEASE = re.compile(r"^v\d+\.\d+\.\d+$")
    CANDIDATE = re.compile(r"^\d+\.\d+\.\d+-rc\.\d+$")

    @classmethod
    def errors(cls, tag: str) -> list[str]:
        """Return why the tag is invalid (empty list = valid)."""
        if cls.RELEASE.match(tag) or cls.CANDIDATE.match(tag):
            return []
        return ["tag must be vX.Y.Z (release on master) or X.Y.Z-rc.N (on stage)"]
