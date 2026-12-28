#!/usr/bin/env python3
"""Compatibility entry point: build the shadcn/ui + Vite site.

Deprecated in favor of `npm run build`. Kept so existing scripts that call
`python3 scripts/build_site.py` keep working.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    print("scripts/build_site.py is deprecated; running `npm run build` instead.")
    return subprocess.call(["npm", "run", "build"], cwd=ROOT)


if __name__ == "__main__":
    sys.exit(main())
