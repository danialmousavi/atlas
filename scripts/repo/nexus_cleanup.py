"""Keep only the newest build images in Nexus (CI job `nexus-cleanup`, scheduled).

Every develop build pushes ``<prefix>/<app>:<short sha>``. This script keeps the
newest ``NEXUS_KEEP`` sha tags of each image and deletes the older ones. Other
tags (``develop``, ``latest``, ``v1.2.3``) are never touched.

Deleting a tag frees no disk by itself. Two scheduled Nexus tasks finish the job:
"Docker - Delete unused manifests and images", then "Admin - Compact blob store".

Env: NEXUS_URL (default https://172.24.16.78), NEXUS_USER, NEXUS_PASSWORD,
NEXUS_DOCKER_REPO (default docker-hosted), NEXUS_IMAGE_PREFIX (default insurance/),
NEXUS_KEEP (default 10), NEXUS_CA_FILE (default: nexus-ca.crt next to deploy/).

Usage: nexus_cleanup.py [--dry-run]
"""

import base64
import json
import os
import re
import ssl
import sys
import urllib.parse
from dataclasses import dataclass
from datetime import UTC, datetime
from http import HTTPStatus
from http.client import HTTPException, HTTPSConnection
from pathlib import Path
from typing import Any

SHA_TAG = re.compile(r"^[0-9a-f]{7,40}$")
DEFAULT_CA = Path(__file__).resolve().parent.parent / "deploy" / "nexus-ca.crt"


class NexusError(Exception):
    """Nexus answered with an error status (0 = network error)."""

    def __init__(self, status: int, body: bytes) -> None:
        super().__init__(f"Nexus API {status}: {body[:300]!r}")
        self.status = status


@dataclass(frozen=True, slots=True)
class Image:
    """One tag of one image, as Nexus lists it."""

    id: str
    name: str
    tag: str
    pushed: datetime


class NexusClient:
    """The two Nexus REST calls this job needs: list and delete components."""

    TIMEOUT = 30

    def __init__(self, url: str, user: str, password: str, ca_file: str) -> None:
        parts = urllib.parse.urlsplit(url)
        if parts.scheme != "https" or not parts.netloc:
            msg = f"NEXUS_URL must be https, got {url!r}"
            raise ValueError(msg)
        self.host = parts.netloc
        self.base = parts.path.rstrip("/")
        self.context = ssl.create_default_context(cafile=ca_file)
        token = base64.b64encode(f"{user}:{password}".encode()).decode()
        self.auth = f"Basic {token}"

    def components(self, repository: str) -> list[dict[str, Any]]:
        """Every component of a repository (follows the continuation token)."""
        items: list[dict[str, Any]] = []
        token = ""
        while True:
            query = {"repository": repository}
            if token:
                query["continuationToken"] = token
            page = self._call(
                "GET", f"/service/rest/v1/components?{urllib.parse.urlencode(query)}"
            )
            items += page["items"]
            token = page.get("continuationToken") or ""
            if not token:
                return items

    def delete(self, component_id: str) -> None:
        """Delete one component (one image tag)."""
        self._call("DELETE", f"/service/rest/v1/components/{component_id}")

    def _call(self, method: str, path: str) -> Any:
        connection = HTTPSConnection(
            self.host, timeout=self.TIMEOUT, context=self.context
        )
        try:
            connection.request(
                method,
                f"{self.base}{path}",
                headers={"Authorization": self.auth, "Accept": "application/json"},
            )
            response = connection.getresponse()
            raw = response.read()
        except (OSError, HTTPException) as exc:
            raise NexusError(0, str(exc).encode()) from exc
        finally:
            connection.close()
        if response.status >= HTTPStatus.BAD_REQUEST:
            raise NexusError(response.status, raw)
        return json.loads(raw) if raw else None


class Cleanup:
    """Pick and delete the old sha tags."""

    def __init__(self, prefix: str, keep: int) -> None:
        self.prefix = prefix
        self.keep = keep

    def images(self, components: list[dict[str, Any]]) -> list[Image]:
        """Our sha-tagged images; other tags and other images are left out."""
        found = []
        for item in components:
            name, tag = item.get("name", ""), item.get("version", "")
            if not name.startswith(self.prefix) or not SHA_TAG.match(tag):
                continue
            dates = [
                datetime.fromisoformat(asset[key])
                for asset in item.get("assets", [])
                for key in ("blobCreated", "lastModified")
                if asset.get(key)
            ]
            pushed = max(dates, default=datetime.min.replace(tzinfo=UTC))
            found.append(Image(item["id"], name, tag, pushed))
        return found

    def old(self, images: list[Image]) -> list[Image]:
        """For each image name, every sha tag after the newest ``keep``."""
        by_name: dict[str, list[Image]] = {}
        for image in images:
            by_name.setdefault(image.name, []).append(image)
        doomed = []
        for tags in by_name.values():
            tags.sort(key=lambda image: image.pushed, reverse=True)
            doomed += tags[self.keep :]
        return doomed


def main(argv: list[str]) -> int:
    """Delete (or with --dry-run, list) the old tags."""
    dry_run = "--dry-run" in argv
    env = os.environ
    user, password = env.get("NEXUS_USER", ""), env.get("NEXUS_PASSWORD", "")
    if not user or not password:
        print("NEXUS_USER or NEXUS_PASSWORD is not set; skipping.")
        return 0
    client = NexusClient(
        env.get("NEXUS_URL", "https://172.24.16.78"),
        user,
        password,
        env.get("NEXUS_CA_FILE", str(DEFAULT_CA)),
    )
    cleanup = Cleanup(
        env.get("NEXUS_IMAGE_PREFIX", "insurance/"), int(env.get("NEXUS_KEEP", "10"))
    )
    repo = env.get("NEXUS_DOCKER_REPO", "docker-hosted")
    images = cleanup.images(client.components(repo))
    doomed = cleanup.old(images)
    print(f"{len(images)} sha tag(s) in {repo}, keep {cleanup.keep} per image")
    print(f"{len(doomed)} to delete")
    verb = "would delete" if dry_run else "delete"
    for image in doomed:
        when = f"{image.pushed:%Y-%m-%d %H:%M}"
        print(f"  {verb} {image.name}:{image.tag} ({when})")
        if not dry_run:
            client.delete(image.id)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
