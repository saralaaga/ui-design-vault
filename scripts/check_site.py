#!/usr/bin/env python3
"""Check local links and assets in the generated site. Standard library only."""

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
    candidate = (page.parent / path).resolve() if not path.startswith("/") else (SITE / path.lstrip("/")).resolve()
    if candidate.is_dir():
        candidate = candidate / "index.html"
    return candidate


def main() -> int:
    if not SITE.exists():
        print("site/ does not exist; run python3 scripts/build_site.py first")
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

    index = json.loads((SITE / "index.json").read_text(encoding="utf-8"))
    for entry in index["entries"]:
        for key in ("url", "demo", "screenshot"):
            value = entry.get(key)
            if value and not (SITE / value).exists():
                problems.append(f"index.json: {entry['id']}.{key} -> missing {value}")
    for token in index["tokens"]:
        if not (SITE / token["file"]).exists():
            problems.append(f"index.json: token file missing {token['file']}")
    for ref in index["references"]:
        if not (SITE / ref["file"]).exists():
            problems.append(f"index.json: reference file missing {ref['file']}")

    print(f"Scanned {len(pages)} HTML pages, {checked} local links/assets, {len(index['entries'])} entries.")
    if problems:
        print(f"{len(problems)} problem(s):")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print("All local links and assets resolve.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
