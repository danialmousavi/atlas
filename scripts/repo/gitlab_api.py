"""Minimal GitLab REST client shared by the commit hook and the CI bots.

Standard library only (``http.client``: no URL schemes, no redirects).
"""

import json
import os
import subprocess
import urllib.parse
from http import HTTPStatus
from http.client import HTTPConnection, HTTPException, HTTPSConnection
from typing import Any

from conventions import REPO
from git_cli import Git


class GitLabError(Exception):
    """GitLab answered with an error status (0 = network error)."""

    def __init__(self, status: int, body: bytes) -> None:
        super().__init__(f"GitLab API {status}: {body[:200]!r}")
        self.status = status


class TokenFinder:
    """The developer's personal token for the commit hook.

    1. ``INSURANCE_GITLAB_TOKEN`` env var (``token_env`` in repo.json), else
    2. the password git already uses for this GitLab (``git credential fill``),
       when it is a personal access token (starts with ``glpat-``), else
    3. ``GITLAB_TOKEN`` (may belong to another GitLab, so it is tried last).
    """

    PREFIX = "glpat-"

    @classmethod
    def find(cls) -> str:
        """Return the token, or ``""`` when none is set up."""
        own = os.environ.get(REPO.get("token_env", "INSURANCE_GITLAB_TOKEN"), "")
        return own or cls._from_git_credentials() or os.environ.get("GITLAB_TOKEN", "")

    @classmethod
    def _from_git_credentials(cls) -> str:
        parts = urllib.parse.urlsplit(REPO["gitlab_api"])
        query = f"protocol={parts.scheme}\nhost={parts.netloc}\n\n"
        env = {**os.environ, "GIT_TERMINAL_PROMPT": "0", "GIT_ASKPASS": "true"}
        if Git.EXECUTABLE is None:
            return ""
        try:
            out = subprocess.run(
                [Git.EXECUTABLE, "credential", "fill"],
                input=query,
                capture_output=True,
                text=True,
                env=env,
                timeout=10,
                check=False,
            ).stdout
        except (OSError, subprocess.TimeoutExpired):
            return ""
        for line in out.splitlines():
            key, _, value = line.partition("=")
            if key == "password" and value.startswith(cls.PREFIX):
                return value
        return ""


class GitLabClient:
    """Issues, notes and labels for one project."""

    TIMEOUT = 20
    ERROR_STATUS = HTTPStatus.BAD_REQUEST

    def __init__(self, api: str, project: str, token: str) -> None:
        parts = urllib.parse.urlsplit(api)
        if parts.scheme not in {"http", "https"} or not parts.netloc:
            msg = f"GitLab API URL must be http(s), got {api!r}"
            raise ValueError(msg)
        self.connection_class = (
            HTTPSConnection if parts.scheme == "https" else HTTPConnection
        )
        self.host = parts.netloc
        self.prefix = (
            f"{parts.path.rstrip('/')}/projects/{urllib.parse.quote(project, safe='')}"
        )
        self.token = token

    @classmethod
    def for_repo(cls, token: str) -> "GitLabClient":
        """Client for this repo, from scripts/repo/repo.json."""
        return cls(REPO["gitlab_api"], REPO["project_path"], token)

    def create_issue(self, title: str, description: str, labels: list[str]) -> int:
        """Create an issue and return its iid."""
        data = {"title": title, "description": description, "labels": ",".join(labels)}
        return int(self._call("POST", "/issues", data)["iid"])

    def issue_exists(self, iid: int) -> bool:
        """True when issue ``iid`` exists in the project."""
        try:
            self._call("GET", f"/issues/{iid}")
        except GitLabError as exc:
            if exc.status == HTTPStatus.NOT_FOUND:
                return False
            raise
        return True

    def find_issue_by_title(self, text: str, *, exact: bool = False) -> int | None:
        """Return the iid of an issue whose title contains (or equals) ``text``."""
        query = urllib.parse.urlencode({"search": text, "in": "title", "state": "all"})
        found = self._call("GET", f"/issues?{query}")
        if exact:
            found = [i for i in found if i["title"] == text]
        return int(found[0]["iid"]) if found else None

    def update_issue(self, iid: int, **fields: str) -> None:
        """Change issue fields (description, state_event, ...)."""
        self._call("PUT", f"/issues/{iid}", dict(fields))

    def note_exists(self, iid: int, text: str) -> bool:
        """True when a note on the issue already mentions ``text``."""
        notes = self._call("GET", f"/issues/{iid}/notes?per_page=100")
        return any(text in note["body"] for note in notes)

    def add_note(self, iid: int, body: str) -> None:
        """Comment on an issue."""
        self._call("POST", f"/issues/{iid}/notes", {"body": body})

    def labels(self, iid: int) -> list[str]:
        """Current labels of an issue."""
        return list(self._call("GET", f"/issues/{iid}")["labels"])

    def add_labels(self, iid: int, labels: list[str]) -> None:
        """Add labels to an issue (existing labels are kept)."""
        self._call("PUT", f"/issues/{iid}", {"add_labels": ",".join(labels)})

    def remove_labels(self, iid: int, labels: list[str]) -> None:
        """Remove labels from an issue."""
        self._call("PUT", f"/issues/{iid}", {"remove_labels": ",".join(labels)})

    def close_issue(self, iid: int) -> None:
        """Close an issue."""
        self.update_issue(iid, state_event="close")

    def call(self, method: str, path: str, data: dict[str, Any] | None = None) -> Any:
        """Any project API call (path relative to /projects/:id)."""
        return self._call(method, path, data)

    def _call(self, method: str, path: str, data: dict[str, Any] | None = None) -> Any:
        body = json.dumps(data).encode() if data is not None else None
        connection = self.connection_class(self.host, timeout=self.TIMEOUT)
        try:
            connection.request(
                method,
                f"{self.prefix}{path}",
                body=body,
                headers={
                    "PRIVATE-TOKEN": self.token,
                    "Content-Type": "application/json",
                },
            )
            response = connection.getresponse()
            raw = response.read()
        except (OSError, HTTPException) as exc:
            raise GitLabError(0, str(exc).encode()) from exc
        finally:
            connection.close()
        if response.status >= self.ERROR_STATUS:
            raise GitLabError(response.status, raw)
        return json.loads(raw or b"null")
