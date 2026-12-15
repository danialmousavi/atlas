"""Validate the branch (or tag) name.

Usage:
    check_branch_name.py               # current (pre-commit) / pushed (pre-push) branch
    check_branch_name.py <branch>      # CI
    check_branch_name.py --tag <tag>   # CI on tag pipelines
"""

import os
import sys

from conventions import BranchConvention, TagConvention
from git_cli import Git


class RefNameChecker:
    """Run the branch / tag conventions and print the result."""

    def run(self, argv: list[str]) -> int:
        """Return 0 when the name follows the git flow."""
        if argv[:1] == ["--tag"]:
            name, errors = argv[1], TagConvention.errors(argv[1])
        else:
            pushed = os.environ.get("PRE_COMMIT_REMOTE_BRANCH", "").removeprefix(
                "refs/heads/"
            )
            name = (
                argv[0]
                if argv
                else pushed or Git.run("rev-parse", "--abbrev-ref", "HEAD").strip()
            )
            if name == "HEAD":  # detached (rebase in progress): nothing to check
                return 0
            errors = BranchConvention.errors(name)
        for error in errors:
            print(f"✗ '{name}': {error}")
        return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(RefNameChecker().run(sys.argv[1:]))
