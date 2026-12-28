# UI Design Vault

公开的前端 UI 设计资产库。目标不是收集图片，而是沉淀可复用的设计知识：每个案例都保留 **参考 → 拆解 → 试做 → 结论**，包括被接受/被拒绝的原因、可运行的 demo、design tokens 与经验教训。

- 站点：静态、纯公开、无登录、无追踪，运行时不请求外部 CDN / 字体 / 网络
- 技术栈：React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui（New York / Zinc）
- 发布输出：`site/`（Cloudflare Workers Static Assets）
- 机器可读数据：根目录 `index.json` 与 `site/index.json`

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
  prepare_site.py    # 生成 src/data/vault.json、public/media、index.json
  add_route_shells.py # 为每个公开路由复制 index.html 壳
  check_site.py      # 检查路由壳、构建产物中的本地链接/资源
  build_site.py      # 兼容入口，等价于 npm run build
src/
  components/ui/     # shadcn/ui 组件（New York 风格）
  components/        # 站点级组件
  pages/             # 首页、详情、references、tokens、404
  data/vault.json    # 生成文件，不提交
public/              # favicon、404、robots；media 为生成目录
site/                # 构建产物（提交进仓库，发布目录）
index.json           # 机器可读索引（构建生成）
docs/
  site-design-notes.md
  preview/           # 首页、详情页、references、tokens 的真实渲染截图
```

## 构建

要求 Node.js 20+、npm 10+、Python 3.9+。

```bash
npm ci
npm run build          # 生成数据 → tsc → vite build → 路由 HTML 壳
python3 scripts/check_site.py
```

构建完成后会为每个已知公开路由写出静态壳：

```text
site/index.html
site/entries/<slug>/index.html   # 6 个案例
site/references/index.html
site/tokens/index.html
```

这些文件是 `site/index.html` 的副本，保持 `/assets/...` 绝对引用；部署平台无需 SPA rewrite 也能让直接访问正常渲染。

开发预览：

```bash
npm run dev            # 自动生成数据并启动 Vite
npm run preview        # 本地预览 site/ 构建产物
```

`npm run build` 会先运行 `scripts/prepare_site.py`：只复制 `meta.json` 的 `files` 中声明的文件到 `public/media/`，同时生成 `src/data/vault.json`、根 `index.json` 与 `site/index.json`。`vite build` 之后由 `scripts/add_route_shells.py` 为所有公开路由写壳。`public/media/`、`src/data/vault.json`、`node_modules/` 均为生成物，不提交。

## 路由

站点是 SPA，但每个公开路由都有独立静态壳，不依赖平台 rewrite：

```text
/                       site/index.html
/entries/<slug>/        site/entries/<slug>/index.html
/references/            site/references/index.html
/tokens/                site/tokens/index.html
```

不提供 `_redirects`：Workers Static Assets 会拒绝 Pages 式的 `/* /index.html 200`，并报 `Invalid _redirects configuration: Infinite loop detected`。构建后的 `site/` 不包含该文件，`check_site.py` 会校验。可用地址：

- `/` 案例索引（支持 `?status=`、`?tag=`、`?q=` 筛选）
- `/entries/<slug>/` 案例详情（demo iframe + 拆解笔记 + tokens/来源/截图）
- `/references/` 参考档案
- `/tokens/` design tokens 汇总

详情页直接刷新或直接输入 URL 时，静态托管返回对应目录的 `index.html`，React Router 再按路径渲染。

## 发布

- 平台：Cloudflare Workers Static Assets（建站引擎执行 `npx wrangler deploy site --name ui-design-vault`）
- 输出目录：`site/`
- 构建命令：`npm run build`（或留空使用仓库内已提交的 `site/`）
- 自定义域：`ui.qian-qu.com`（部署由建站引擎执行，本仓库不含凭据）

## 新增一个案例

1. 新建 `entries/<slug>/`，放入 `meta.json`、`notes.md`、`demo.html`、`screenshot.png`。`notes.md` 必须回答四段：参考、拆解、试做、结论；被拒案例必须写拒绝原因，找不到原话就标注「待确认」。
2. 在 `meta.json` 的 `files` 里列出要发布的文件；构建只复制这些文件。
3. 如需复用 tokens，在 `tokens/` 新增 JSON，并在 meta 的 `tokens` 填文件名。
4. 运行 `npm run build && python3 scripts/check_site.py`。
5. 更新 `docs/preview/` 截图（真实浏览器渲染），提交 `entries/`、`tokens/`、`site/`、`index.json`。

## 约束

- demo 不依赖外部 CDN、字体或网络请求。
- 不打印、不提交任何密钥或 token。
- 不编造评审证据；找不到来源时保留「待确认」或 `evidence_gap`。
- 状态只表示设计方向是否被采用，不代表设计质量高低。
