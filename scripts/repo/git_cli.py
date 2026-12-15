"""The one place scripts run git (absolute path, fixed argv, no shell)."""

import shutil
import subprocess


class GitNotFoundError(RuntimeError):
    """``git`` is not on PATH."""


class Git:
    """Thin wrapper around the git executable."""

    EXECUTABLE = shutil.which("git")

    @classmethod
    def run(cls, *args: str) -> str:
        """Run ``git <args>`` and return stdout."""
        if cls.EXECUTABLE is None:
            msg = "git executable not found on PATH"
            raise GitNotFoundError(msg)
        return subprocess.run(
            [cls.EXECUTABLE, *args],
            check=True,
            capture_output=True,
            text=True,
        ).stdout
