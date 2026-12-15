"""Minimal Jira Server REST client (API v2 + Agile) for the CI bots.

Standard library only (``http.client``: no URL schemes, no redirects).
Auth: Jira personal access token (``Authorization: Bearer``), Jira 8.14+.
"""

import json
import urllib.parse
from http import HTTPStatus
from http.client import HTTPConnection, HTTPException, HTTPSConnection
from typing import Any


class JiraError(Exception):
    """Jira answered with an error status (0 = network error)."""

    def __init__(self, status: int, body: bytes) -> None:
        super().__init__(f"Jira API {status}: {body[:300]!r}")
        self.status = status


class JiraClient:
    """Issues, links, transitions and sprints for one Jira project.

    ``related_project``: for a shared Jira project (e.g. EN, Engineering) whose
    "Related Project" select field names the product. When set, searches see only
    that product's issues and new tasks get the value.
    """

    RELATED_FIELD = "Related Project"

    TIMEOUT = 20
    ERROR_STATUS = HTTPStatus.BAD_REQUEST

    def __init__(
        self, url: str, project: str, token: str, related_project: str = ""
    ) -> None:
        parts = urllib.parse.urlsplit(url)
        if parts.scheme not in {"http", "https"} or not parts.netloc:
            msg = f"Jira URL must be http(s), got {url!r}"
            raise ValueError(msg)
        self.connection_class = (
            HTTPSConnection if parts.scheme == "https" else HTTPConnection
        )
        self.host = parts.netloc
        self.base = parts.path.rstrip("/")
        self.project = project
        self.token = token
        self.related_project = related_project

    def find_by_label(self, label: str) -> str | None:
        """Key of an issue in the project with ``label``, or None."""
        jql = f'project = "{self.project}" AND labels = "{label}"'
        if self.related_project:
            jql += f' AND "{self.RELATED_FIELD}" = "{self.related_project}"'
        query = urllib.parse.urlencode({"jql": jql, "maxResults": 1, "fields": "key"})
        found = self._call("GET", f"/rest/api/2/search?{query}")["issues"]
        return found[0]["key"] if found else None

    def user_exists(self, username: str) -> bool:
        """True when a Jira user with this exact username exists."""
        query = urllib.parse.urlencode({"username": username})
        try:
            self._call("GET", f"/rest/api/2/user?{query}")
        except JiraError as exc:
            if exc.status == HTTPStatus.NOT_FOUND:
                return False
            raise
        return True

    def create_task(
        self,
        summary: str,
        description: str,
        labels: list[str],
        assignee: str | None,
    ) -> str:
        """Create a Task and return its key (e.g. EN-12)."""
        fields: dict[str, Any] = {
            "project": {"key": self.project},
            "issuetype": {"name": "Task"},
            "summary": summary[:250],
            "description": description,
            "labels": labels,
        }
        if assignee:
            fields["assignee"] = {"name": assignee}
        if self.related_project:
            fields[self._field_id(self.RELATED_FIELD)] = {"value": self.related_project}
        return str(self._call("POST", "/rest/api/2/issue", {"fields": fields})["key"])

    def add_labels(self, key: str, labels: list[str]) -> None:
        """Add labels to an issue (existing labels are kept)."""
        data = {"update": {"labels": [{"add": label} for label in labels]}}
        self._call("PUT", f"/rest/api/2/issue/{key}", data)

    def add_link(self, key: str, url: str, title: str) -> None:
        """Add a web link (shown under "Issue links")."""
        data = {"object": {"url": url, "title": title}}
        self._call("POST", f"/rest/api/2/issue/{key}/remotelink", data)

    def move_to_done(self, key: str) -> bool:
        """Run the first transition that ends in a "done" status."""
        transitions = self._call("GET", f"/rest/api/2/issue/{key}/transitions")
        for transition in transitions["transitions"]:
            if transition["to"]["statusCategory"]["key"] == "done":
                data = {"transition": {"id": transition["id"]}}
                self._call("POST", f"/rest/api/2/issue/{key}/transitions", data)
                return True
        return False

    def add_to_active_sprint(self, board: str, key: str) -> int | None:
        """Put the issue in the board's active sprint; None when there is none."""
        sprints = self._call(
            "GET", f"/rest/agile/1.0/board/{board}/sprint?state=active"
        )["values"]
        if not sprints:
            return None
        sprint = int(sprints[0]["id"])
        self._call("POST", f"/rest/agile/1.0/sprint/{sprint}/issue", {"issues": [key]})
        return sprint

    def _field_id(self, name: str) -> str:
        """Id of a field by its name (``customfield_10200``)."""
        for field in self._call("GET", "/rest/api/2/field"):
            if field["name"] == name:
                return str(field["id"])
        msg = f"Jira has no field named {name!r}".encode()
        raise JiraError(0, msg)

    def _call(self, method: str, path: str, data: dict[str, Any] | None = None) -> Any:
        body = json.dumps(data).encode() if data is not None else None
        connection = self.connection_class(self.host, timeout=self.TIMEOUT)
        try:
            connection.request(
                method,
                f"{self.base}{path}",
                body=body,
                headers={
                    "Authorization": f"Bearer {self.token}",
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            )
            response = connection.getresponse()
            raw = response.read()
        except (OSError, HTTPException) as exc:
            raise JiraError(0, str(exc).encode()) from exc
        finally:
            connection.close()
        if response.status >= self.ERROR_STATUS:
            raise JiraError(response.status, raw)
        return json.loads(raw or b"null")
