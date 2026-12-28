#!/usr/bin/env python3
"""Prepare the data and static media that the React site consumes.

Inputs (repository content sources):
  entries/<slug>/meta.json, notes.md, demo html, screenshots, ...
  components/<slug>/meta.json, demo.html, snippet.html, notes.md
  references/*.md
  tokens/*.json

Outputs:
  src/data/vault.json   typed content for the Vite/React app (generated)
  public/media/         copied demo assets, references and tokens (generated)
  public/index.json     machine-readable index served with the site (generated)
  index.json            same machine-readable index at the repository root
"""

from __future__ import annotations

import html
import json
import re
import shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENTRIES = ROOT / "entries"
COMPONENTS = ROOT / "components"
REFERENCES = ROOT / "references"
TOKENS = ROOT / "tokens"
PUBLIC = ROOT / "public"
DATA = ROOT / "src" / "data"

STATUS_LABEL = {
    "accepted": "Accepted",
    "rejected": "Rejected",
    "experiment": "Experiment",
}

STATUS_NOTE = {
    "accepted": "已采用",
    "rejected": "已拒绝",
    "experiment": "探索中 / 未定稿",
}

# Stable English category keys -> display labels. Order defines the UI order.
COMPONENT_CATEGORIES = {
    "buttons": "按钮与操作",
    "cards": "卡片与容器",
    "navigation": "导航",
    "selection": "选择与输入",
    "status": "状态与反馈",
    "controls": "控件",
}


# --------------------------------------------------------------------------
# Markdown (small, dependency-free subset)
# --------------------------------------------------------------------------

INLINE_CODE = re.compile(r"`([^`]+)`")


def inline(text: str) -> str:
    text = html.escape(text, quote=False)
    codes: list[str] = []

    def keep_code(m: re.Match) -> str:
        codes.append(f"<code>{m.group(1)}</code>")
        return f"\x00{len(codes) - 1}\x00"

    text = INLINE_CODE.sub(keep_code, text)
    text = re.sub(
        r"\[([^\]]+)\]\((https?://[^)\s]+)\)",
        r'<a href="\2" rel="noopener noreferrer" target="_blank">\1</a>',
        text,
    )
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", text)
    for i, code in enumerate(codes):
        text = text.replace(f"\x00{i}\x00", code)
    return text


def render_markdown(source: str) -> str:
    lines = source.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    i = 0
    in_ul = in_ol = False

    def close_lists() -> None:
        nonlocal in_ul, in_ol
        if in_ul:
            out.append("</ul>")
            in_ul = False
        if in_ol:
            out.append("</ol>")
            in_ol = False

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            close_lists()
            i += 1
            continue

        if stripped.startswith("```"):
            close_lists()
            fence = stripped[3:].strip()
            i += 1
            block: list[str] = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            i += 1
            lang = f' class="language-{html.escape(fence)}"' if fence else ""
            out.append(f"<pre><code{lang}>{html.escape(chr(10).join(block))}</code></pre>")
            continue

        m = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if m:
            close_lists()
            level = len(m.group(1))
            out.append(f"<h{level}>{inline(m.group(2))}</h{level}>")
            i += 1
            continue

        if re.match(r"^(-{3,}|\*{3,})$", stripped):
            close_lists()
            out.append("<hr>")
            i += 1
            continue

        if stripped.startswith(">"):
            close_lists()
            quote: list[str] = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote.append(lines[i].strip()[1:].strip())
                i += 1
            out.append(f"<blockquote><p>{inline(' '.join(quote))}</p></blockquote>")
            continue

        if stripped.startswith("|") and i + 1 < len(lines) and re.match(
            r"^\|[\s:|-]+\|$", lines[i + 1].strip()
        ):
            close_lists()
            header = [c.strip() for c in stripped.strip("|").split("|")]
            i += 2
            rows: list[list[str]] = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            out.append('<div class="table-wrap"><table><thead><tr>')
            out += [f"<th>{inline(c)}</th>" for c in header]
            out.append("</tr></thead><tbody>")
            for row in rows:
                out.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in row) + "</tr>")
            out.append("</tbody></table></div>")
            continue

        m = re.match(r"^[-*]\s+(.*)$", stripped)
        if m:
            if not in_ul:
                close_lists()
                out.append("<ul>")
                in_ul = True
            out.append(f"<li>{inline(m.group(1))}</li>")
            i += 1
            continue

        m = re.match(r"^\d+[.)]\s+(.*)$", stripped)
        if m:
            if not in_ol:
                close_lists()
                out.append("<ol>")
                in_ol = True
            out.append(f"<li>{inline(m.group(1))}</li>")
            i += 1
            continue

        close_lists()
        paragraph = [stripped]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if (
                not nxt
                or nxt.startswith(("#", "|", ">", "```", "- ", "* "))
                or re.match(r"^\d+[.)]\s+", nxt)
            ):
                break
            paragraph.append(nxt)
            i += 1
        out.append(f"<p>{inline(' '.join(paragraph))}</p>")

    close_lists()
    return "\n".join(out)


def split_sections(notes: str) -> list[dict]:
    """Split notes.md on level-2 headings into renderable sections."""
    parts = re.split(r"(?m)^##\s+(.+?)\s*$", notes)
    sections: list[dict] = []
    for index in range(1, len(parts) - 1, 2):
        title = parts[index].strip()
        body = parts[index + 1].strip()
        if not body:
            continue
        sections.append(
            {
                "id": f"section-{len(sections) + 1}",
                "title": title,
                "markdown": body,
                "html": render_markdown(body),
            }
        )
    return sections


# --------------------------------------------------------------------------
# Load content
# --------------------------------------------------------------------------

def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def load_entries() -> list[dict]:
    items = []
    for meta_path in sorted(ENTRIES.glob("*/meta.json")):
        meta = read_json(meta_path)
        meta["_dir"] = meta_path.parent
        meta.setdefault("order", 99)
        meta.setdefault("tags", [])
        meta.setdefault("files", [])
        notes_path = meta_path.parent / "notes.md"
        notes = notes_path.read_text(encoding="utf-8") if notes_path.exists() else ""
        # The detail page renders the title itself; drop the duplicate leading H1.
        notes = re.sub(r"\A\s*#\s+[^\n]+\n", "", notes, count=1)
        meta["_notes"] = notes
        items.append(meta)
    items.sort(key=lambda m: (m.get("order", 99), m.get("date", "")))
    return items


def load_components() -> list[dict]:
    items = []
    if not COMPONENTS.exists():
        return items
    for meta_path in sorted(COMPONENTS.glob("*/meta.json")):
        meta = read_json(meta_path)
        directory = meta_path.parent
        category = meta.get("category", "")
        if category not in COMPONENT_CATEGORIES:
            raise SystemExit(
                f"components/{directory.name}: unknown category {category!r}"
            )
        for required in ("slug", "title", "summary", "sourceEntry", "sourceFile"):
            if not meta.get(required):
                raise SystemExit(
                    f"components/{directory.name}: missing {required!r}"
                )
        if meta["slug"] != directory.name:
            raise SystemExit(
                f"components/{directory.name}: slug must match the directory name"
            )
        for name in ("demo.html", "snippet.html"):
            if not (directory / name).exists():
                raise SystemExit(f"components/{directory.name}: missing {name}")
        meta["_dir"] = directory
        meta.setdefault("categoryName", COMPONENT_CATEGORIES[category])
        meta.setdefault("tags", [])
        meta.setdefault("variants", [])
        meta.setdefault("usage", [])
        meta.setdefault("files", [])
        notes_path = directory / "notes.md"
        notes = notes_path.read_text(encoding="utf-8") if notes_path.exists() else ""
        notes = re.sub(r"\A\s*#\s+[^\n]+\n", "", notes, count=1)
        meta["_notes"] = notes
        meta["_snippet"] = (directory / "snippet.html").read_text(encoding="utf-8")
        files = list(dict.fromkeys(["demo.html", "snippet.html"] + list(meta["files"])))
        for name in files:
            if not (directory / name).exists():
                raise SystemExit(f"components/{directory.name}: listed file missing {name}")
        meta["_files"] = files
        items.append(meta)

    def sort_key(item: dict) -> tuple:
        order = list(COMPONENT_CATEGORIES).index(item["category"])
        return (order, item["title"])

    items.sort(key=sort_key)
    return items


def load_tokens() -> list[dict]:
    result = []
    for path in sorted(TOKENS.glob("*.json")):
        data = read_json(path)
        data["_file"] = path.name
        result.append(data)
    return result


def plain_excerpt(text: str) -> str:
    """Flatten markdown to a short, readable single-line excerpt."""
    lines = []
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith(("#", "|", "```", ">")):
            continue
        if re.fullmatch(r"[-*_]{3,}", stripped):
            continue
        stripped = re.sub(r"^[-*+]\s+", "", stripped)
        stripped = re.sub(r"^\d+[.)]\s+", "", stripped)
        stripped = re.sub(r"`([^`]+)`", r"\1", stripped)
        stripped = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", stripped)
        stripped = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", stripped)
        stripped = re.sub(r"\*\*([^*]+)\*\*", r"\1", stripped)
        stripped = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"\1", stripped)
        stripped = stripped.replace("**", "").strip()
        if stripped:
            lines.append(stripped)
    excerpt = " ".join(lines)
    if len(excerpt) > 260:
        excerpt = excerpt[:260].rstrip() + "…"
    return excerpt


def load_references() -> list[dict]:
    result = []
    for path in sorted(REFERENCES.glob("*.md")):
        if path.name == "README.md":
            continue
        text = path.read_text(encoding="utf-8")
        title = path.stem
        for line in text.splitlines():
            if line.startswith("# "):
                title = line[2:].strip()
                break
        body = re.sub(r"\A\s*#\s+[^\n]+\n", "", text, count=1)
        result.append(
            {
                "file": path.name,
                "title": title,
                "excerpt": plain_excerpt(text),
                "markdown": text,
                "html": render_markdown(body),
            }
        )
    return result


# --------------------------------------------------------------------------
# Outputs
# --------------------------------------------------------------------------

def copy_media(
    entries: list[dict],
    tokens: list[dict],
    references: list[dict],
    components: list[dict],
) -> None:
    media = PUBLIC / "media"
    if media.exists():
        shutil.rmtree(media)
    (media / "entries").mkdir(parents=True)
    (media / "references").mkdir(parents=True)
    (media / "tokens").mkdir(parents=True)
    (media / "components").mkdir(parents=True)

    for entry in entries:
        slug = entry["id"]
        out_media = media / "entries" / slug
        out_media.mkdir(parents=True, exist_ok=True)
        for item in entry.get("files", []):
            src = entry["_dir"] / item["path"]
            if not src.exists():
                raise SystemExit(f"Missing file for {slug}: {src}")
            target = out_media / item["path"]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, target)

    for ref in references:
        shutil.copy2(REFERENCES / ref["file"], media / "references" / ref["file"])

    for token in tokens:
        shutil.copy2(TOKENS / token["_file"], media / "tokens" / token["_file"])

    for component in components:
        slug = component["slug"]
        out_media = media / "components" / slug
        out_media.mkdir(parents=True, exist_ok=True)
        for name in component["_files"]:
            target = out_media / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(component["_dir"] / name, target)


def build_vault(
    entries: list[dict],
    tokens: list[dict],
    references: list[dict],
    components: list[dict],
) -> dict:
    vault_entries = []
    for entry in entries:
        slug = entry["id"]
        files = [
            {
                "path": item["path"],
                "label": item.get("label", item["path"]),
                "kind": item.get("kind", "file"),
                "url": f"/media/entries/{slug}/{item['path']}",
            }
            for item in entry.get("files", [])
        ]
        vault_entries.append(
            {
                "id": slug,
                "title": entry["title"],
                "subtitle": entry.get("subtitle", ""),
                "status": entry["status"],
                "statusLabel": STATUS_LABEL.get(entry["status"], entry["status"].title()),
                "statusNote": STATUS_NOTE.get(entry["status"], ""),
                "summary": entry.get("summary", ""),
                "tags": entry.get("tags", []),
                "date": entry.get("date", ""),
                "order": entry.get("order", 99),
                "verdict": entry.get("verdict"),
                "rejectionReason": entry.get("rejection_reason"),
                "rejectedAt": entry.get("rejected_at"),
                "evidenceGap": entry.get("evidence_gap"),
                "pending": entry.get("pending"),
                "source": entry.get("source", {}),
                "sourceUrls": entry.get("source_urls", []),
                "tokenSlug": (entry.get("tokens") or "").replace(".json", "") or None,
                "demoUrl": f"/media/entries/{slug}/{entry['demo']}" if entry.get("demo") else None,
                "screenshotUrl": f"/media/entries/{slug}/{entry['screenshot']}" if entry.get("screenshot") else None,
                "files": files,
                "notes": entry.get("_notes", ""),
                "sections": split_sections(entry.get("_notes", "")),
            }
        )

    vault_tokens = [
        {
            key: value
            for key, value in token.items()
            if key != "_file"
        }
        | {"file": f"/media/tokens/{token['_file']}"}
        for token in tokens
    ]

    vault_components = [
        {
            "slug": component["slug"],
            "title": component["title"],
            "category": component["category"],
            "categoryName": component["categoryName"],
            "summary": component["summary"],
            "sourceEntry": component["sourceEntry"],
            "sourceFile": component["sourceFile"],
            "sourceRef": component.get("sourceRef", ""),
            "status": component.get("status", "accepted"),
            "statusLabel": STATUS_LABEL.get(
                component.get("status", "accepted"), "Accepted"
            ),
            "statusNote": STATUS_NOTE.get(component.get("status", "accepted"), ""),
            "evidenceGap": component.get("evidenceGap", ""),
            "tags": component.get("tags", []),
            "variants": component.get("variants", []),
            "usage": component.get("usage", []),
            "a11y": component.get("a11y", ""),
            "codeSnippet": component["_snippet"],
            "previewUrl": f"/media/components/{component['slug']}/demo.html",
            "files": [
                {
                    "path": name,
                    "url": f"/media/components/{component['slug']}/{name}",
                }
                for name in component["_files"]
            ],
            "notes": component.get("_notes", ""),
            "sections": split_sections(component.get("_notes", "")),
            "url": f"components/{component['slug']}/",
        }
        for component in components
    ]

    return {
        "generatedAt": date.today().isoformat(),
        "entries": vault_entries,
        "components": vault_components,
        "componentCategories": [
            {"key": key, "name": name, "count": sum(
                1 for item in components if item["category"] == key
            )}
            for key, name in COMPONENT_CATEGORIES.items()
        ],
        "tokens": vault_tokens,
        "references": [
            {
                "file": ref["file"],
                "title": ref["title"],
                "excerpt": ref["excerpt"],
                "html": ref["html"],
                "url": f"/media/references/{ref['file']}",
            }
            for ref in references
        ],
    }


def build_index(
    entries: list[dict],
    tokens: list[dict],
    references: list[dict],
    components: list[dict],
) -> dict:
    index_entries = []
    for entry in entries:
        slug = entry["id"]
        index_entries.append(
            {
                "id": slug,
                "title": entry["title"],
                "subtitle": entry.get("subtitle", ""),
                "status": entry["status"],
                "summary": entry.get("summary", ""),
                "tags": entry.get("tags", []),
                "date": entry.get("date", ""),
                "verdict": entry.get("verdict"),
                "rejection_reason": entry.get("rejection_reason"),
                "source": entry.get("source", {}),
                "source_urls": entry.get("source_urls", []),
                "tokens": entry.get("tokens"),
                "demo": f"media/entries/{slug}/{entry['demo']}" if entry.get("demo") else None,
                "screenshot": f"media/entries/{slug}/{entry['screenshot']}" if entry.get("screenshot") else None,
                "files": [
                    {
                        "path": item["path"],
                        "label": item.get("label", item["path"]),
                        "kind": item.get("kind", "file"),
                        "url": f"media/entries/{slug}/{item['path']}",
                    }
                    for item in entry.get("files", [])
                ],
                "url": f"entries/{slug}/",
                "notes": entry.get("_notes", ""),
            }
        )

    return {
        "title": "UI Design Vault",
        "generated_at": date.today().isoformat(),
        "count": len(entries),
        "component_count": len(components),
        "entries": index_entries,
        "components": [
            {
                "slug": component["slug"],
                "title": component["title"],
                "category": component["category"],
                "category_name": component["categoryName"],
                "summary": component["summary"],
                "source_entry": component["sourceEntry"],
                "source_file": component["sourceFile"],
                "status": component.get("status", "accepted"),
                "evidence_gap": component.get("evidenceGap", ""),
                "tags": component.get("tags", []),
                "demo": f"media/components/{component['slug']}/demo.html",
                "snippet": f"media/components/{component['slug']}/snippet.html",
                "files": [
                    {
                        "path": name,
                        "url": f"media/components/{component['slug']}/{name}",
                    }
                    for name in component["_files"]
                ],
                "url": f"components/{component['slug']}/",
            }
            for component in components
        ],
        "tokens": [
            {
                "slug": token["slug"],
                "name": token["name"],
                "file": f"media/tokens/{token['_file']}",
                "url": f"tokens/#{token['slug']}",
            }
            for token in tokens
        ],
        "references": [
            {
                "title": ref["title"],
                "file": f"media/references/{ref['file']}",
                "url": f"references/#{Path(ref['file']).stem}",
            }
            for ref in references
        ],
    }


def main() -> None:
    entries = load_entries()
    components = load_components()
    tokens = load_tokens()
    references = load_references()

    PUBLIC.mkdir(exist_ok=True)
    DATA.mkdir(parents=True, exist_ok=True)

    copy_media(entries, tokens, references, components)

    vault = build_vault(entries, tokens, references, components)
    (DATA / "vault.json").write_text(
        json.dumps(vault, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    index = build_index(entries, tokens, references, components)
    payload = json.dumps(index, ensure_ascii=False, indent=2) + "\n"
    (ROOT / "index.json").write_text(payload, encoding="utf-8")
    (PUBLIC / "index.json").write_text(payload, encoding="utf-8")

    print(
        f"Prepared {len(entries)} entries, {len(components)} components, "
        f"{len(tokens)} token sets, {len(references)} references."
    )
    print(f"Data: {DATA / 'vault.json'}")
    print(f"Media: {PUBLIC / 'media'}")


if __name__ == "__main__":
    main()
