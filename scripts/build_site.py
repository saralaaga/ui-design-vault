#!/usr/bin/env python3
"""Build the ui-design-vault static site using only the Python standard library.

Inputs:
  entries/<slug>/meta.json, notes.md, demo.html, screenshot.png, ...
  references/*.md
  tokens/*.json

Outputs:
  site/                 static site (Cloudflare Pages output directory)
  index.json            machine-readable index at repository root
  site/index.json       same index, served with the site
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
REFERENCES = ROOT / "references"
TOKENS = ROOT / "tokens"
SITE = ROOT / "site"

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
            out.append("<div class=\"table-wrap\"><table><thead><tr>")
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


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------

def esc(value: object) -> str:
    return html.escape(str(value), quote=True)


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def status_badge(status: str) -> str:
    label = STATUS_LABEL.get(status, status.title())
    return f'<span class="stamp stamp-{esc(status)}">{esc(label)}</span>'


def rel(url: str) -> str:
    return url


def page(title: str, body: str, prefix: str, description: str = "") -> str:
    desc = description or "前端 UI 设计资产档案馆：参考、拆解、试做与结论。"
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="stylesheet" href="{prefix}assets/site.css">
</head>
<body>
<a class="skip" href="#main">跳到主要内容</a>
<header class="masthead">
  <div class="wrap masthead-inner">
    <a class="brand" href="{prefix}index.html" aria-label="UI Design Vault 首页">
      <span class="brand-mark" aria-hidden="true">UDV</span>
      <span class="brand-text">UI Design Vault<small>界面设计档案馆</small></span>
    </a>
    <nav class="nav" aria-label="主导航">
      <a href="{prefix}index.html">Index</a>
      <a href="{prefix}references/index.html">References</a>
      <a href="{prefix}tokens/index.html">Tokens</a>
      <a href="{prefix}index.html#about">About</a>
    </nav>
  </div>
</header>
{body}
<footer class="footer">
  <div class="wrap footer-inner">
    <p>UI Design Vault · 公开设计资产库 · 内容来自 <a href="https://github.com/saralaaga/StudyRoom" rel="noopener noreferrer" target="_blank">StudyRoom</a> 的已归档设计实践。</p>
    <p class="mono">Build {esc(date.today().isoformat())} · static · no CDN · no tracking</p>
  </div>
</footer>
<script src="{prefix}assets/site.js" defer></script>
</body>
</html>
"""


def leader_rows(rows: list[tuple[str, str]]) -> str:
    return "".join(
        f'<div class="ledger-row"><dt>{esc(k)}</dt><dd>{v}</dd></div>' for k, v in rows
    )


# --------------------------------------------------------------------------
# Load model
# --------------------------------------------------------------------------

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
        # The detail page already renders the title; drop the duplicate leading H1.
        notes = re.sub(r"\A\s*#\s+[^\n]+\n", "", notes, count=1)
        meta["_notes"] = notes
        items.append(meta)
    items.sort(key=lambda m: (m.get("order", 99), m.get("date", "")))
    return items


def load_tokens() -> list[dict]:
    result = []
    for path in sorted(TOKENS.glob("*.json")):
        data = read_json(path)
        data["_file"] = path.name
        result.append(data)
    return result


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
        lines = []
        for line in text.splitlines():
            stripped = line.strip()
            if not stripped or stripped.startswith(("#", "|", "```", ">")):
                continue
            if re.match(r"^[-*]\s+", stripped):
                stripped = stripped[2:].strip()
            else:
                stripped = re.sub(r"^\d+[.)]\s+", "", stripped)
            if stripped:
                lines.append(stripped)
        excerpt = " ".join(lines)
        if len(excerpt) > 260:
            excerpt = excerpt[:260].rstrip() + "…"
        result.append(
            {
                "file": path.name,
                "title": title,
                "excerpt": excerpt,
                "body": text,
                "html": render_markdown(text),
            }
        )
    return result


# --------------------------------------------------------------------------
# Pages
# --------------------------------------------------------------------------

def build_index(entries: list[dict], tokens: list[dict]) -> str:
    counts = {key: sum(1 for e in entries if e["status"] == key) for key in STATUS_LABEL}
    tags = sorted({tag for e in entries for tag in e.get("tags", [])})

    stats = "".join(
        f'<div class="stat"><span class="stat-n">{counts[key]:02d}</span>'
        f'<span class="stat-label">{esc(STATUS_LABEL[key])}</span></div>'
        for key in ("accepted", "rejected", "experiment")
    )

    rows = []
    for index, entry in enumerate(entries, start=1):
        slug = entry["id"]
        thumb = entry.get("screenshot", "")
        tags_html = "".join(f'<span class="tag">{esc(t)}</span>' for t in entry.get("tags", []))
        rows.append(
            f"""<article class="entry-row" data-status="{esc(entry['status'])}"
  data-tags="{esc(' '.join(entry.get('tags', [])))}"
  data-search="{esc((entry['title'] + ' ' + entry.get('subtitle','') + ' ' + entry.get('summary','') + ' ' + ' '.join(entry.get('tags', []))).lower())}">
  <div class="entry-number mono">{index:02d}</div>
  <div class="entry-copy">
    <div class="entry-top">{status_badge(entry['status'])}<span class="mono entry-date">{esc(entry.get('date',''))}</span></div>
    <h2 class="entry-title"><a href="entries/{esc(slug)}/index.html">{esc(entry['title'])}</a></h2>
    <p class="entry-sub">{esc(entry.get('subtitle',''))}</p>
    <p class="entry-summary">{esc(entry.get('summary',''))}</p>
    <div class="tag-row">{tags_html}</div>
  </div>
  <a class="entry-thumb" href="entries/{esc(slug)}/index.html" aria-label="查看 {esc(entry['title'])}">
    <img src="media/entries/{esc(slug)}/{esc(thumb)}" alt="{esc(entry['title'])} 的界面截图" loading="lazy">
    <span class="thumb-arrow" aria-hidden="true">↗</span>
  </a>
</article>"""
        )

    body = f"""
<main id="main">
  <section class="hero wrap">
    <div class="hero-copy">
      <p class="kicker mono">Archive · Vol. 01 · 2026</p>
      <h1>界面设计<br><em>档案馆</em></h1>
      <p class="hero-lede">不是图片收藏，而是可复用的前端设计知识：每一份资产都留下<strong>参考 → 拆解 → 试做 → 结论</strong>，包括被拒绝的原因、可运行的 demo 与提炼出的 tokens。</p>
      <div class="hero-meta mono">
        <span>{len(entries):02d} entries</span><span>{len(tokens):02d} token sets</span><span>StudyRoom archive</span>
      </div>
    </div>
    <aside class="hero-stats" aria-label="档案统计">
      <p class="mono label">Holdings</p>
      {stats}
      <p class="hero-note">所有案例来自真实项目评审，未做美化性改写。状态只表示设计方向是否被采用，不代表质量高低。</p>
    </aside>
  </section>

  <section class="index-section wrap" aria-labelledby="index-title">
    <div class="section-head">
      <h2 id="index-title" class="section-title">Index <span class="mono">/ 资产索引</span></h2>
      <p class="section-note">按状态、标签与关键词筛选。点击进入案例，可查看完整拆解、可运行 demo 与 tokens。</p>
    </div>

    <div class="filters" role="search">
      <div class="filter-status" role="group" aria-label="按状态筛选">
        <button type="button" class="chip is-active" data-status="all" aria-pressed="true">All <span class="chip-count">{len(entries):02d}</span></button>
        <button type="button" class="chip" data-status="accepted" aria-pressed="false">Accepted <span class="chip-count">{counts['accepted']:02d}</span></button>
        <button type="button" class="chip" data-status="rejected" aria-pressed="false">Rejected <span class="chip-count">{counts['rejected']:02d}</span></button>
        <button type="button" class="chip" data-status="experiment" aria-pressed="false">Experiment <span class="chip-count">{counts['experiment']:02d}</span></button>
      </div>
      <div class="filter-search">
        <label class="sr-only" for="search">搜索案例</label>
        <input id="search" type="search" placeholder="搜索标题、摘要或标签…" autocomplete="off">
        <span class="mono search-hint">/</span>
      </div>
    </div>

    <div class="tag-filter" role="group" aria-label="按标签筛选">
      <span class="mono tag-filter-label">Tags</span>
      <button type="button" class="tag-chip is-active" data-tag="all" aria-pressed="true">全部</button>
      {''.join(f'<button type="button" class="tag-chip" data-tag="{esc(t)}" aria-pressed="false">{esc(t)}</button>' for t in tags)}
    </div>

    <p class="result-line mono" id="result-line" aria-live="polite">{len(entries):02d} / {len(entries):02d} entries</p>

    <div class="entry-list" id="entry-list">
      {''.join(rows)}
    </div>
    <p class="empty" id="empty" hidden>没有符合条件的案例。清除筛选后再试。</p>
  </section>

  <section class="about wrap" id="about" aria-labelledby="about-title">
    <div class="about-grid">
      <div>
        <p class="kicker mono">Method</p>
        <h2 id="about-title" class="section-title">记录判断，<br>而不只是结果。</h2>
      </div>
      <div class="about-copy">
        <p>每份资产都回答四个问题：参考了什么、如何拆解、做了什么试做、为什么接受或拒绝。被拒绝的方向同样保留，因为它们划出了不该再走的路。</p>
        <p>站点是纯静态的：Python 标准库构建，零外部字体、脚本与 CDN。demo 全部自包含，可直接作为 Cloudflare Pages 的 <code>site/</code> 输出目录发布。</p>
        <ul class="plain-list">
          <li><span class="mono">01</span> 参考与来源可追溯，缺口明确标注「待确认」。</li>
          <li><span class="mono">02</span> 拆解落到具体 tokens，而不是形容词。</li>
          <li><span class="mono">03</span> 结论说明适用边界与不要照搬的部分。</li>
        </ul>
      </div>
    </div>
  </section>
</main>
"""
    return page("UI Design Vault · 界面设计档案馆", body, "", "前端 UI 设计资产档案馆：参考、拆解、试做与结论。")


def build_entry(entry: dict, tokens_by_slug: dict) -> str:
    slug = entry["id"]
    title = entry["title"]
    files = entry.get("files", [])
    source = entry.get("source", {})
    status = entry["status"]

    token_data = tokens_by_slug.get(entry.get("tokens", "").replace(".json", ""))

    facts = [
        ("Status", f'{status_badge(status)} <span class="muted">{esc(STATUS_NOTE.get(status, ""))}</span>'),
        ("Date", f'<span class="mono">{esc(entry.get("date", ""))}</span>'),
        ("Source", f'<a href="https://github.com/{esc(source.get("repo", ""))}" rel="noopener noreferrer" target="_blank">{esc(source.get("repo", "—"))}</a>'),
        ("Branch", f'<code>{esc(source.get("branch", "—"))}</code>'),
    ]
    if source.get("commit"):
        facts.append(("Commit", f'<code>{esc(source["commit"])}</code>'))
    if source.get("prs"):
        facts.append(("PR", ", ".join(f'<a href="https://github.com/{esc(source.get("repo",""))}/pull/{p}" rel="noopener noreferrer" target="_blank">#{p}</a>' for p in source["prs"])))
    if source.get("issues"):
        facts.append(("Issue", ", ".join(f'<a href="https://github.com/{esc(source.get("repo",""))}/issues/{n}" rel="noopener noreferrer" target="_blank">#{n}</a>' for n in source["issues"])))

    verdict_block = ""
    if entry.get("verdict"):
        verdict_block = f'<div class="verdict verdict-{esc(status)}"><p class="mono label">Verdict</p><p>{esc(entry["verdict"])}</p></div>'
    if entry.get("rejection_reason"):
        verdict_block += f'<div class="rejection"><p class="mono label">Rejection reason · {esc(entry.get("rejected_at", "待补"))}</p><p>{esc(entry["rejection_reason"])}</p></div>'
    if entry.get("evidence_gap"):
        verdict_block += f'<div class="gap"><p class="mono label">Evidence gap</p><p>{esc(entry["evidence_gap"])}</p></div>'
    if entry.get("pending"):
        verdict_block += f'<div class="gap"><p class="mono label">Pending</p><p>{esc(entry["pending"])}</p></div>'

    demo = entry.get("demo", "")
    demo_block = ""
    if demo:
        demo_block = f"""
    <section class="demo-section" aria-labelledby="demo-title">
      <div class="section-head compact">
        <h2 id="demo-title" class="section-title">Live demo <span class="mono">/ 试做</span></h2>
        <a class="text-link" href="../../media/entries/{esc(slug)}/{esc(demo)}" target="_blank" rel="noopener">打开原始 demo ↗</a>
      </div>
      <div class="viewer">
        <div class="viewer-bar">
          <span class="mono">375 × 812 · self-contained</span>
          <span class="mono">scroll inside ↕</span>
        </div>
        <div class="viewer-stage">
          <iframe src="../../media/entries/{esc(slug)}/{esc(demo)}" title="{esc(title)} 可运行 demo" loading="lazy"></iframe>
        </div>
        <p class="viewer-note">demo 为 375px 小程序界面，在框内滚动；无外部字体、CDN 或网络请求。</p>
      </div>
    </section>"""

    files_block = ""
    if files:
        items = []
        for f in files:
            href = f"../../media/entries/{esc(slug)}/{esc(f['path'])}"
            items.append(
                f'<li><a href="{href}" target="_blank" rel="noopener">{esc(f.get("label", f["path"]))}</a>'
                f'<span class="mono file-path">{esc(f["path"])}</span></li>'
            )
        files_block = f"""
      <section class="side-block">
        <h2 class="side-title mono">Files</h2>
        <ul class="file-list">{''.join(items)}</ul>
      </section>"""

    tokens_link = ""
    if token_data:
        tokens_link = f"""
      <section class="side-block">
        <h2 class="side-title mono">Tokens</h2>
        <p class="side-copy">{esc(token_data.get('name', ''))}</p>
        <p><a class="text-link" href="../../tokens/index.html#{esc(token_data['slug'])}">查看 token 组 ↗</a></p>
      </section>"""

    urls = entry.get("source_urls", [])
    urls_block = ""
    if urls:
        urls_block = f"""
      <section class="side-block">
        <h2 class="side-title mono">Links</h2>
        <ul class="link-list">{''.join(f'<li><a href="{esc(u)}" target="_blank" rel="noopener noreferrer">{esc(u)}</a></li>' for u in urls)}</ul>
      </section>"""

    thumb = entry.get("screenshot")
    thumb_block = ""
    if thumb:
        thumb_block = f"""
      <section class="side-block">
        <h2 class="side-title mono">Screenshot</h2>
        <a class="side-shot" href="../../media/entries/{esc(slug)}/{esc(thumb)}" target="_blank" rel="noopener">
          <img src="../../media/entries/{esc(slug)}/{esc(thumb)}" alt="{esc(title)} 界面截图" loading="lazy">
        </a>
      </section>"""

    body = f"""
<main id="main" class="detail">
  <div class="wrap">
    <nav class="breadcrumb mono" aria-label="面包屑">
      <a href="../../index.html">Index</a><span aria-hidden="true">/</span><span>{esc(entry['id'])}</span>
    </nav>

    <header class="detail-head">
      <div class="detail-title">
        <div class="entry-top">{status_badge(status)}<span class="mono entry-date">{esc(entry.get('date',''))}</span></div>
        <h1>{esc(title)}</h1>
        <p class="detail-sub">{esc(entry.get('subtitle',''))}</p>
        <p class="detail-summary">{esc(entry.get('summary',''))}</p>
        <div class="tag-row">{''.join(f'<span class="tag">{esc(t)}</span>' for t in entry.get('tags', []))}</div>
      </div>
      <div class="stamp-large stamp-large-{esc(status)}" aria-hidden="true">{esc(STATUS_LABEL.get(status, status))}</div>
    </header>

    {verdict_block}

    {demo_block}

    <div class="detail-body">
      <article class="notes">
        {render_markdown(entry.get('_notes',''))}
      </article>
      <aside class="detail-aside" aria-label="案例元数据">
        <section class="side-block">
          <h2 class="side-title mono">Record</h2>
          <dl class="facts">{leader_rows(facts)}</dl>
        </section>
        {tokens_link}
        {files_block}
        {urls_block}
        {thumb_block}
      </aside>
    </div>
  </div>
</main>
"""
    return page(f"{title} · UI Design Vault", body, "../../", entry.get("summary", ""))


def token_value_html(value: object) -> str:
    raw = json.dumps(value, ensure_ascii=False) if not isinstance(value, str) else value
    hexes = re.findall(r"#[0-9A-Fa-f]{6}", raw)
    swatch = ""
    if hexes:
        swatch = f'<span class="swatch" style="background:{esc(hexes[0])}"></span>'
    elif isinstance(value, str) and "gradient" in value:
        swatch = f'<span class="swatch" style="background:{esc(value)}"></span>'
    return f'<span class="token-value">{swatch}<code>{esc(raw)}</code></span>'


def build_tokens(tokens: list[dict]) -> str:
    sections = []
    for data in tokens:
        groups = []
        for group, values in data.get("tokens", {}).items():
            if isinstance(values, dict):
                rows = "".join(
                    f'<div class="token-row"><dt>{esc(k)}</dt><dd>{token_value_html(v)}</dd></div>'
                    for k, v in values.items()
                )
                groups.append(f'<div class="token-group"><h3 class="mono">{esc(group)}</h3><dl>{rows}</dl></div>')
            else:
                groups.append(f'<div class="token-group"><h3 class="mono">{esc(group)}</h3><p>{token_value_html(values)}</p></div>')
        notes = "".join(f"<li>{inline(n)}</li>" for n in data.get("notes", []))
        sections.append(f"""
    <section class="token-section" id="{esc(data['slug'])}">
      <header class="token-head">
        <div>
          <p class="kicker mono">{esc(data['slug'])}</p>
          <h2>{esc(data['name'])}</h2>
          <p class="token-desc">{esc(data.get('description',''))}</p>
        </div>
        <a class="text-link" href="../media/tokens/{esc(data['_file'])}" target="_blank" rel="noopener">原始 JSON ↗</a>
      </header>
      <p class="token-source mono">Source: {esc(data.get('source',''))}</p>
      <div class="token-groups">{''.join(groups)}</div>
      {f'<ul class="token-notes">{notes}</ul>' if notes else ''}
    </section>""")

    body = f"""
<main id="main" class="page">
  <div class="wrap">
    <header class="page-head">
      <p class="kicker mono">Tokens · 跨案例复用</p>
      <h1>设计令牌</h1>
      <p class="page-lede">从每个案例里提炼出的颜色、形状、阴影、字体与动效。保留来源与适用边界；不是“好看就收集”，而是“能解释为什么”。</p>
    </header>
    <div class="token-index" aria-label="令牌目录">
      {''.join(f'<a href="#{esc(t["slug"])}"><span class="mono">{i:02d}</span>{esc(t["name"])}</a>' for i, t in enumerate(tokens, start=1))}
    </div>
    {''.join(sections)}
  </div>
</main>
"""
    return page("Tokens · UI Design Vault", body, "../", "跨案例复用的设计令牌。")


def build_references(references: list[dict]) -> str:
    cards = []
    for i, ref in enumerate(references, start=1):
        cards.append(f"""
    <article class="ref-card">
      <div class="ref-num mono">{i:02d}</div>
      <div class="ref-copy">
        <h2><a href="#{esc(Path(ref['file']).stem)}">{esc(ref['title'])}</a></h2>
        <p class="ref-excerpt">{inline(ref['excerpt'])}</p>
        <div class="ref-links">
          <a class="text-link" href="../media/references/{esc(ref['file'])}" target="_blank" rel="noopener">原文 Markdown ↗</a>
          <a class="text-link" href="#{esc(Path(ref['file']).stem)}">页内展开 ↓</a>
        </div>
      </div>
    </article>""")

    full = []
    for ref in references:
        full.append(f"""
    <section class="ref-doc" id="{esc(Path(ref['file']).stem)}">
      <header class="section-head compact">
        <h2 class="section-title">{esc(ref['title'])}</h2>
        <a class="text-link" href="#main">回到顶部 ↑</a>
      </header>
      <div class="ref-prose">{ref['html']}</div>
    </section>""")

    body = f"""
<main id="main" class="page">
  <div class="wrap">
    <header class="page-head">
      <p class="kicker mono">References · 来源与拆解</p>
      <h1>参考档案</h1>
      <p class="page-lede">每条结论背后的规范、时间线与参考页。公开链接只收集无需登录的页面；内部粘贴材料保存在浏览器之外，不复制原文页面。</p>
    </header>
    <div class="ref-list">{''.join(cards)}</div>
    <section class="public-links" aria-labelledby="links-title">
      <h2 id="links-title" class="section-title">Public links</h2>
      <ul class="plain-list">
        <li><a href="https://www.vitsoe.com/us/about/good-design" target="_blank" rel="noopener noreferrer">Vitsœ · Dieter Rams: Ten Principles for Good Design</a></li>
        <li><a href="https://www.braun.com/en-us/design" target="_blank" rel="noopener noreferrer">Braun · Design</a></li>
        <li><a href="https://ui.shadcn.com/docs/components" target="_blank" rel="noopener noreferrer">shadcn/ui · Components</a></li>
        <li><a href="https://github.com/saralaaga/StudyRoom" target="_blank" rel="noopener noreferrer">GitHub · saralaaga/StudyRoom</a></li>
      </ul>
    </section>
    {''.join(full)}
  </div>
</main>
"""
    return page("References · UI Design Vault", body, "../", "案例背后的规范、来源与时间线。")


def build_404() -> str:
    body = """
<main id="main" class="page">
  <div class="wrap not-found">
    <p class="kicker mono">404</p>
    <h1>这一页不在档案里。</h1>
    <p>链接可能已被重命名，或者该案例尚未归档。</p>
    <p><a class="text-link" href="index.html">返回资产索引 ↗</a></p>
  </div>
</main>
"""
    return page("404 · UI Design Vault", body, "", "页面不存在。")


# --------------------------------------------------------------------------
# Build
# --------------------------------------------------------------------------

def main() -> None:
    entries = load_entries()
    tokens = load_tokens()
    references = load_references()
    tokens_by_slug = {t["slug"]: t for t in tokens}

    if SITE.exists():
        shutil.rmtree(SITE)
    (SITE / "assets").mkdir(parents=True)
    (SITE / "entries").mkdir()
    (SITE / "references").mkdir()
    (SITE / "tokens").mkdir()
    (SITE / "media" / "entries").mkdir(parents=True)
    (SITE / "media" / "references").mkdir(parents=True)
    (SITE / "media" / "tokens").mkdir(parents=True)

    # Assets
    shutil.copy2(ROOT / "docs" / "assets" / "site.css", SITE / "assets" / "site.css")
    shutil.copy2(ROOT / "docs" / "assets" / "site.js", SITE / "assets" / "site.js")

    # Entries: copy only files declared in meta, then render pages.
    index_entries = []
    for entry in entries:
        slug = entry["id"]
        out_media = SITE / "media" / "entries" / slug
        out_media.mkdir(parents=True, exist_ok=True)
        for f in entry.get("files", []):
            src = entry["_dir"] / f["path"]
            if not src.exists():
                raise SystemExit(f"Missing file for {slug}: {src}")
            target = out_media / f["path"]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, target)

        out_dir = SITE / "entries" / slug
        out_dir.mkdir(parents=True)
        (out_dir / "index.html").write_text(build_entry(entry, tokens_by_slug), encoding="utf-8")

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
                "demo": f"media/entries/{slug}/{entry.get('demo','')}" if entry.get("demo") else None,
                "screenshot": f"media/entries/{slug}/{entry.get('screenshot','')}" if entry.get("screenshot") else None,
                "url": f"entries/{slug}/index.html",
                "notes": entry.get("_notes", ""),
            }
        )

    # References
    for ref in references:
        shutil.copy2(REFERENCES / ref["file"], SITE / "media" / "references" / ref["file"])

    # Tokens
    for token in tokens:
        shutil.copy2(TOKENS / token["_file"], SITE / "media" / "tokens" / token["_file"])

    # Pages
    (SITE / "index.html").write_text(build_index(entries, tokens), encoding="utf-8")
    (SITE / "tokens" / "index.html").write_text(build_tokens(tokens), encoding="utf-8")
    (SITE / "references" / "index.html").write_text(build_references(references), encoding="utf-8")
    (SITE / "404.html").write_text(build_404(), encoding="utf-8")

    index = {
        "title": "UI Design Vault",
        "generated_at": date.today().isoformat(),
        "count": len(entries),
        "entries": index_entries,
        "tokens": [
            {"slug": t["slug"], "name": t["name"], "file": f"media/tokens/{t['_file']}", "url": f"tokens/index.html#{t['slug']}"}
            for t in tokens
        ],
        "references": [
            {"title": r["title"], "file": f"media/references/{r['file']}", "url": f"references/index.html#{Path(r['file']).stem}"}
            for r in references
        ],
    }
    payload = json.dumps(index, ensure_ascii=False, indent=2) + "\n"
    (ROOT / "index.json").write_text(payload, encoding="utf-8")
    (SITE / "index.json").write_text(payload, encoding="utf-8")

    print(f"Built {len(entries)} entries, {len(tokens)} token sets, {len(references)} references")
    print(f"Output: {SITE}")


if __name__ == "__main__":
    main()
