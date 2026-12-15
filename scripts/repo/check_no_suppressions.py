"""Reject inline lint / type / security suppressions (Python and JS/TS).

Fix the code instead. Rule exceptions for a whole area live in the linter
config (ruff.toml, pyproject.toml, eslint config), reviewed once.

Usage: check_no_suppressions.py <file> [<file> ...]
"""

import re
import sys
from pathlib import Path


class SuppressionChecker:
    """Find suppression comments, per file type."""

    # Built from parts so this file does not match itself.
    HASH = re.compile(
        r"#\s*(?:"
        + "|".join(
            (
                "no" + "qa",
                "type:" + r"\s*ignore",
                "no" + "sec",
                "pragma:" + r"\s*allowlist",
                "pylint:" + r"\s*disable",
            )
        )
        + r")\b",
        re.IGNORECASE,
    )
    SLASH = re.compile(
        r"(?://|/\*)\s*(?:"
        + "|".join(
            (
                "eslint-" + "disable",
                "@ts-" + "ignore",
                "@ts-" + "nocheck",
                "@ts-" + "expect-error",
                "biome-" + "ignore",
                "oxlint-" + "disable",
            )
        )
        + r")",
    )
    HASH_SUFFIXES = frozenset(
        {".py", ".pyi", ".yml", ".yaml", ".toml", ".cfg", ".ini", ".sh"}
    )
    SLASH_SUFFIXES = frozenset(
        {".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".vue", ".svelte"}
    )

    def findings(self, path: Path) -> list[str]:
        """Return ``path:line: text`` for each suppression in one file."""
        if path.suffix in self.HASH_SUFFIXES or path.name == "Dockerfile":
            pattern = self.HASH
        elif path.suffix in self.SLASH_SUFFIXES:
            pattern = self.SLASH
        else:
            return []
        try:
            lines = path.read_text(encoding="utf-8").splitlines()
        except (OSError, UnicodeDecodeError):
            return []
        return [
            f"{path}:{n}: {line.strip()}"
            for n, line in enumerate(lines, 1)
            if pattern.search(line)
        ]

    def run(self, paths: list[str]) -> int:
        """Print every finding; exit 1 if there is any."""
        found = [hit for raw in paths for hit in self.findings(Path(raw))]
        for hit in found:
            print(f"✗ {hit}")
        if found:
            print("\nInline suppressions are not allowed. Fix the code.")
        return 1 if found else 0


if __name__ == "__main__":
    sys.exit(SuppressionChecker().run(sys.argv[1:]))
