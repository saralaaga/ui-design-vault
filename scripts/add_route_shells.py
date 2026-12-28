#!/usr/bin/env python3
"""Write static HTML shells for every known public route. Standard library only.

The deployment target serves `site/` as Workers Static Assets, which does not
guarantee SPA rewrites. Each public route therefore gets its own
`<route>/index.html` copy of the built shell. Asset URLs stay absolute
(`/assets/...`), so React Router can render the route from the request path.
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
SHELL = SITE / "index.html"
INDEX = SITE / "index.json"

FIXED_ROUTES = ("references/", "components/", "tokens/")


def route_path(route: str) -> Path:
    normalized = route.strip("/")
    if not normalized or ".." in Path(normalized).parts:
        raise ValueError(f"invalid route: {route!r}")
    return SITE / normalized / "index.html"


def main() -> int:
    if not SHELL.exists():
        print(f"missing build shell: {SHELL.relative_to(ROOT)}; run vite build first")
        return 1
    if not INDEX.exists():
        print(f"missing {INDEX.relative_to(ROOT)}; run prepare_site.py first")
        return 1

    index = json.loads(INDEX.read_text(encoding="utf-8"))
    routes = (
        [entry["url"] for entry in index.get("entries", [])]
        + [component["url"] for component in index.get("components", [])]
        + list(FIXED_ROUTES)
    )

    written = 0
    for route in routes:
        destination = route_path(route)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(SHELL, destination)
        written += 1

    print(f"Wrote {written} static route shells under site/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
