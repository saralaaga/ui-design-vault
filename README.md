# UI Design Vault

公开的前端 UI 设计资产库。目标不是收集图片，而是沉淀可复用的设计知识：每个案例都保留 **参考 → 拆解 → 试做 → 结论**，包括被接受/被拒绝的原因、可运行的 demo、设计 tokens 与经验教训。

- 站点：静态、无登录、无外部 CDN / 字体 / 跟踪脚本
- 视觉方向：设计档案馆 / editorial index（详见 [`docs/site-design-notes.md`](docs/site-design-notes.md)）
- 构建：只用 Python 标准库
- 发布输出：`site/`（可直接作为 Cloudflare Pages 静态目录）

## 目录结构

```
entries/<slug>/
  meta.json          # 标题、状态、摘要、标签、来源、tokens、文件、结论/拒绝原因
  notes.md           # 参考 → 拆解 → 试做 → 结论（实质内容，不是模板）
  demo.html          # 自包含 demo（或 demo-*.html）
  screenshot.png     # 真实浏览器渲染截图
  ...                # demo 所需的本地资源
references/          # 来源规范、时间线、参考页摘要
tokens/              # 跨案例可复用的 design tokens（JSON + 说明）
scripts/
  build_site.py      # 生成 index.json 与 site/
  check_site.py      # 检查本地链接与资源是否 404
site/                # 构建产物（提交进仓库，发布目录）
index.json           # 机器可读索引（构建生成）
docs/
  site-design-notes.md
  assets/site.css
  assets/site.js
  preview/           # 首页、详情页、移动端真实渲染截图
```

## 首批资产

| # | 资产 | 状态 | 说明 |
| --- | --- | --- | --- |
| 01 | 博朗拟物风 · 定稿 | Accepted | StudyRoom 顾客端最终视觉方向 |
| 02 | Haiku UI 规范版 | Rejected | 整版替换被 owner 拒绝；规范条目可拆用 |
| 03 | SpaceDesign 橘壳磁带按键试验 | Experiment | 选座页键帽移植，待 owner 确认 |
| 04 | Bento Grid + Minimalism | Experiment | 四色系 Bento，PR #31 合入后被博朗方向取代 |
| 05 | Neumorphism + Bento | Experiment | 双阴影探索，PR #30 关闭；否决原话待补 |
| 06 | shadcn/ui · New York / Zinc | Experiment | 组件体系对照，PR #29/#38 关闭 |

所有案例来自 `saralaaga/StudyRoom` 的真实设计评审，未编造决策。找不到证据的地方在 `meta.json` / `notes.md` 中标注「待确认」或 `evidence_gap`。

## 构建

要求 Python 3.9+，无第三方依赖。

```bash
python3 scripts/build_site.py
```

脚本会清空并重建 `site/`，同时写出根目录 `index.json` 与 `site/index.json`。构建完成后可检查链接：

```bash
python3 scripts/check_site.py
```

## 本地预览

```bash
python3 -m http.server 8123 --directory site
# http://localhost:8123/
```

demo 本身是自包含 HTML，可以直接打开 `entries/<slug>/demo.html`，也可以从详情页的 iframe 查看。

## 发布（待 owner 视觉确认）

- 平台：Cloudflare Pages
- 输出目录：`site/`
- 构建命令：可留空（产物已提交）；若在 CI 构建，使用 `python3 scripts/build_site.py`
- 自定义域：`ui.qian-qu.com`（最终由建站引擎发布，本仓库不包含部署凭据）

## 新增一个案例

1. 新建 `entries/<slug>/`，放入 `meta.json`、`notes.md`、`demo.html`、`screenshot.png`。`notes.md` 必须回答四段：参考、拆解、试做、结论；被拒案例必须写拒绝原因，找不到原话就标注「待确认」。
2. 在 `meta.json` 的 `files` 里列出要发布的文件；构建只复制这些文件。
3. 如需复用 tokens，在 `tokens/` 新增 JSON，并在 meta 的 `tokens` 填文件名。
4. 运行 `python3 scripts/build_site.py && python3 scripts/check_site.py`。
5. 更新 `docs/preview/` 截图（真实浏览器渲染），提交 `entries/`、`tokens/`、`site/`、`index.json`。

## 约束

- demo 不依赖外部 CDN、字体或网络请求。
- 不打印、不提交任何密钥或 token。
- 不复制原项目代码之外的业务数据；参考页只保留公开链接与参数摘要。
- 状态只表示设计方向是否被采用，不代表设计质量高低。
