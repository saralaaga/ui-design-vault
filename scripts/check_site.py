#!/usr/bin/env python3
"""Check local links and assets in the generated static site. Standard library only.

The site is a React SPA deployed as Workers Static Assets. The build writes a
copy of the app shell to every known public route so direct requests render
without relying on SPA rewrites: `/entries/<slug>/`, `/references/`, `/tokens/`.
This script validates those route shells, built HTML, the machine-readable
index, and copied media, and asserts that no `_redirects` file is shipped:
Workers Static Assets rejects Pages-style infinite-loop rewrites. Component
routes (`/components/`, `/components/<slug>/`) and their copied demo/snippet
assets are validated the same way.
"""

from __future__ import annotations

import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


class LinkParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        for attr in ("href", "src"):
            value = values.get(attr)
            if value:
                self.links.append((tag, value))


def resolve(page: Path, target: str) -> Path | None:
    parts = urlsplit(target)
    if parts.scheme or parts.netloc or target.startswith(("#", "mailto:", "data:", "javascript:")):
        return None
    path = unquote(parts.path)
    if not path:
        return None
    if path.startswith("/"):
        candidate = (SITE / path.lstrip("/")).resolve()
    else:
        candidate = (page.parent / path).resolve()
    if candidate.is_dir():
        candidate = candidate / "index.html"
    return candidate


def check_media(problems: list[str], data: dict) -> int:
    checked = 0
    for entry in data["entries"]:
        for key in ("demoUrl", "screenshotUrl"):
            url = entry.get(key)
            if not url:
                continue
            checked += 1
            if not (SITE / url.lstrip("/")).exists():
                problems.append(f"vault.json: {entry['id']}.{key} -> missing {url}")
        for item in entry.get("files", []):
            checked += 1
            if not (SITE / item["url"].lstrip("/")).exists():
                problems.append(
                    f"vault.json: {entry['id']} file -> missing {item['url']}"
                )
    for token in data["tokens"]:
        checked += 1
        if not (SITE / token["file"].lstrip("/")).exists():
            problems.append(f"vault.json: token file missing {token['file']}")
    for ref in data["references"]:
        checked += 1
        if not (SITE / ref["url"].lstrip("/")).exists():
            problems.append(f"vault.json: reference file missing {ref['url']}")
    for component in data.get("components", []):
        checked += 1
        preview = component.get("previewUrl")
        if not preview or not (SITE / preview.lstrip("/")).exists():
            problems.append(
                f"vault.json: {component['slug']}.previewUrl -> missing {preview}"
            )
        if not component.get("codeSnippet", "").strip():
            problems.append(f"vault.json: {component['slug']} has an empty codeSnippet")
        for item in component.get("files", []):
            checked += 1
            if not (SITE / item["url"].lstrip("/")).exists():
                problems.append(
                    f"vault.json: {component['slug']} file -> missing {item['url']}"
                )
    return checked


def main() -> int:
    if not SITE.exists():
        print("site/ does not exist; run npm run build first")
        return 1

    problems: list[str] = []
    checked = 0
    pages = sorted(SITE.rglob("*.html"))
    for page in pages:
        parser = LinkParser()
        parser.feed(page.read_text(encoding="utf-8"))
        for tag, target in parser.links:
            resolved = resolve(page, target)
            if resolved is None:
                continue
            checked += 1
            try:
                resolved.relative_to(SITE.resolve())
            except ValueError:
                problems.append(f"{page.relative_to(ROOT)}: escapes site/ -> {target}")
                continue
            if not resolved.exists():
                problems.append(f"{page.relative_to(ROOT)}: missing {target} ({tag})")

    site_index_path = SITE / "index.json"
    if not site_index_path.exists():
        problems.append("site/index.json is missing")
        index: dict = {"entries": [], "tokens": [], "references": []}
    else:
        index = json.loads(site_index_path.read_text(encoding="utf-8"))

    root_index = ROOT / "index.json"
    if not root_index.exists():
        problems.append("index.json is missing at the repository root")
    elif site_index_path.exists() and root_index.read_bytes() != site_index_path.read_bytes():
        problems.append("root index.json and site/index.json differ")

    for entry in index["entries"]:
        route = entry.get("url", "")
        if not route.startswith(f"entries/{entry['id']}/"):
            problems.append(f"index.json: {entry['id']}.url -> unexpected route {route!r}")
        for key in ("demo", "screenshot"):
            value = entry.get(key)
            if value and not (SITE / value).exists():
                problems.append(f"index.json: {entry['id']}.{key} -> missing {value}")
        for item in entry.get("files", []):
            if not (SITE / item["url"]).exists():
                problems.append(f"index.json: {entry['id']} file missing {item['url']}")
    for token in index["tokens"]:
        if not (SITE / token["file"]).exists():
            problems.append(f"index.json: token file missing {token['file']}")
    for ref in index["references"]:
        if not (SITE / ref["file"]).exists():
            problems.append(f"index.json: reference file missing {ref['file']}")
    for component in index.get("components", []):
        route = component.get("url", "")
        if not route.startswith(f"components/{component['slug']}/"):
            problems.append(
                f"index.json: {component['slug']}.url -> unexpected route {route!r}"
            )
        for key in ("demo", "snippet"):
            value = component.get(key)
            if value and not (SITE / value).exists():
                problems.append(
                    f"index.json: {component['slug']}.{key} -> missing {value}"
                )
        for item in component.get("files", []):
            if not (SITE / item["url"]).exists():
                problems.append(
                    f"index.json: {component['slug']} file missing {item['url']}"
                )

    vault_path = ROOT / "src" / "data" / "vault.json"
    if vault_path.exists():
        checked += check_media(problems, json.loads(vault_path.read_text(encoding="utf-8")))

    if (SITE / "_redirects").exists():
        problems.append(
            "site/_redirects must not exist: Workers Static Assets rejects it"
        )

    shell = SITE / "index.html"
    shell_bytes = shell.read_bytes() if shell.exists() else b""
    routes = (
        [entry.get("url", "") for entry in index["entries"]]
        + [component.get("url", "") for component in index.get("components", [])]
        + ["references/", "components/", "tokens/"]
    )
    for route in routes:
        normalized = str(route).strip("/")
        if not normalized:
            problems.append(f"index.json: empty route {route!r}")
            continue
        route_shell = SITE / normalized / "index.html"
        if not route_shell.exists():
            problems.append(f"missing route shell site/{normalized}/index.html")
        elif route_shell.read_bytes() != shell_bytes:
            problems.append(f"route shell site/{normalized}/index.html differs from site/index.html")

    for required in ("404.html", "favicon.svg", "robots.txt"):
        if not (SITE / required).exists():
            problems.append(f"site/{required} is missing")

    print(
        f"Scanned {len(pages)} HTML pages, {checked} local links/assets, "
        f"{len(routes)} public routes, {len(index['entries'])} entries, "
        f"{len(index.get('components', []))} components, "
        f"{len(index['tokens'])} token sets, {len(index['references'])} references."
    )
    if problems:
        print(f"{len(problems)} problem(s):")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print("All local links and assets resolve.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
