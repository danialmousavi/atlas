"""Block private keys, tokens and real .env files from being committed.

Usage: check_secrets.py <file> [<file> ...]
A false positive is fixed by changing the value (use a placeholder such as
``changeme``), never by an inline ignore comment.
"""

import re
import sys
from pathlib import Path


class SecretScanner:
    """Simple, dependency-free patterns for the secrets that leak most."""

    # Built from parts so this file does not match itself.
    RULES = {
        "private key": re.compile("-----BEGIN [A-Z ]*" + "PRIVATE KEY-----"),
        "GitLab token": re.compile(
            r"\b" + "gl" + r"(?:pat|dt|rt|cbt|ptt|oas)-[0-9A-Za-z_\-]{20,}"
        ),
        "GitHub token": re.compile(r"\b" + "gh" + r"[pousr]_[0-9A-Za-z]{36,}"),
        "AWS key": re.compile(r"\b" + "AK" + r"IA[0-9A-Z]{16}\b"),
        "Slack token": re.compile(r"\b" + "xo" + r"x[abprs]-[0-9A-Za-z-]{10,}"),
        "AI API key": re.compile(r"\b" + "sk-" + r"(?:ant-|proj-)?[0-9A-Za-z_\-]{32,}"),
        "password in URL": re.compile(r"[a-z][a-z0-9+.-]*://[^/\s:@]+:[^/\s@$<{]{6,}@"),
    }
    ENV_FILE = re.compile(r"(^|/)\.env(\.[\w-]+)?$")
    ENV_OK = (".example", ".sample", ".template", ".dist")
    MAX_BYTES = 2_000_000

    def findings(self, path: Path) -> list[str]:
        """Return one line per secret found in ``path``."""
        if self.ENV_FILE.search(path.as_posix()) and not path.name.endswith(
            self.ENV_OK
        ):
            return [
                (
                    f"{path}: real env file; commit '{path.name}.example' "
                    "with placeholders instead"
                )
            ]
        try:
            if path.stat().st_size > self.MAX_BYTES:
                return []
            lines = path.read_text(encoding="utf-8").splitlines()
        except (OSError, UnicodeDecodeError):
            return []
        return [
            f"{path}:{n}: {name}"
            for n, line in enumerate(lines, 1)
            for name, rule in self.RULES.items()
            if rule.search(line)
        ]

    def run(self, paths: list[str]) -> int:
        """Print every finding; exit 1 if there is any."""
        found = [hit for raw in paths for hit in self.findings(Path(raw))]
        for hit in found:
            print(f"✗ {hit}")
        if found:
            print("\nSecrets must not be committed. Use env vars / CI variables.")
        return 1 if found else 0


if __name__ == "__main__":
    sys.exit(SecretScanner().run(sys.argv[1:]))
