# 视觉与实现说明（shadcn/ui 版）

## 方向

站点按「组件文档 / 设计系统索引」的方式组织，而不是旧版的档案馆视觉。目标是让内容可快速查阅：中性色、细边框、清晰层级，视觉退到内容后面。

- shadcn/ui 官方 **New York** 风格、**Zinc/neutral** 主题
- 默认圆角 `0.625rem`、1px 边框、`shadow-sm`，不使用暖纸色、衬线标题或印章装饰
- 系统字体栈（含中文），不加载任何 web font
- 响应式：桌面 3 列案例、移动端单列；筛选与导航在移动端折叠为 Sheet

## 页面结构

- **首页** `/`：顶栏 → Hero（标题、说明、统计 Cards）→ 搜索/状态 Tabs/标签筛选 → 案例 Cards 网格 → 方法说明 → 页脚
- **详情** `/entries/<slug>/`：Breadcrumb → 状态 Badge + 日期 → 标题/摘要/标签 → 结论/拒绝原因/证据缺口 Alerts → demo Card（iframe）→ 拆解笔记 Tabs（参考/拆解/试做/结论）→ 右栏档案、tokens 预览、文件、来源链接、截图
- **组件库** `/components/`：标题/统计 → 分类筛选 pills + 搜索（`?category=`、`?q=` 同步到 URL）→ 按分类分组的三列组件卡片（iframe 预览、分类 Badge、状态、来源与状态数）
- **组件详情** `/components/<slug>/`：Breadcrumb（组件 / 分类 / 名称）→ 分类/状态 Badges → 标题、摘要、来源案例链接 → 证据缺口 Alert → 可运行预览 Card（桌面/移动宽度切换、重载、新标签打开）→ 代码片段 Card（复制按钮，失败时回退 textarea）→ 变体列表 → 使用边界/可访问性 → 提取备注 → 右栏来源（案例、源文件、选择器/行号、相关 tokens）、文件、标签、同分类组件、实验稿 Alert
- **参考** `/references/`：Accordion 原文索引 + 原始 Markdown 下载
- **Tokens** `/tokens/`：目录 + 每个 token 文件的分组 Table、色块、说明
- **404**：SPA 内 NotFound 页；`public/404.html` 作为静态兜底

## 组件

`src/components/ui/` 使用 shadcn 源码（Radix + CVA + Tailwind），不是外观仿制：

- Button、Card、Badge、Input、Tabs、Table、Separator
- Accordion、Alert、Breadcrumb、Sheet

站点组件：`site-header`、`site-footer`、`entry-card`、`status-badge`、`scroll-to-top`。

## 数据流

`entries/`、`components/`、`tokens/`、`references/` 是唯一内容源。`scripts/prepare_site.py`：

1. 读取并排序 `entries/*/meta.json`，保留 notes 中的四段结构；
2. 只复制 `meta.files` 声明的文件到 `public/media/entries/<slug>/`；
3. 用标准库把 notes/references 的 Markdown 渲染为 HTML，生成 `src/data/vault.json`；
4. 校验 `components/*/meta.json`（分类必须是 6 个固定 key 之一），把 demo/snippet/notes 复制到 `public/media/components/<slug>/`，并把代码片段、变体、证据缺口写入 `vault.json`；
5. 同时写出根 `index.json` 与 `public/index.json`，保持机器可读字段（含 `components[]`）。

`vite build` 将 `public/` 与打包后的 JS/CSS 输出到 `site/`；随后 `scripts/add_route_shells.py` 把 `site/index.html` 复制到 6 个案例、12 个组件、`components/`、`references/`、`tokens/` 目录，确保 Workers Static Assets 直接按 URL 返回可渲染的壳，不依赖 `_redirects`。构建产物不包含 `_redirects`；`404.html`、`favicon.svg` 保留。

## 验证

- `npm run build`：数据生成 + TypeScript + Vite
- `python3 scripts/check_site.py`：检查路由壳与 `site/index.html` 一致、所有 HTML 本地链接、index.json 路径、复制后的 demo/截图/token/参考文件，以及 404/favicon/robots，并断言 `site/_redirects` 不存在
- 浏览器烟测：1440 桌面与 390 移动，首页、案例筛选、6 个案例详情、components 总览/筛选/搜索、12 个组件详情及 demo 交互与复制按钮、references、tokens；控制台无错误、无横向溢出、网络无 404
- 组件截图：`docs/preview/components-desktop.png`、`components-mobile.png`、`component-detail.png`、`component-detail-mobile.png`
- 截图见 `docs/preview/`
