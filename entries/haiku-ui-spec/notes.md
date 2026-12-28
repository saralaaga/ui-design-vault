# Haiku UI 规范版 · 已拒绝

## 参考

- 基线：`braun-final` 的博朗拟物风 Demo 与 `ui-design.md`。
- Claude 5.5 Haiku 对现有 Demo 的 UI/视觉/交互评审，产出 `docs/design/customer-braun-ui-spec.md`（470 行、6 章、30 条 P0/P1/P2 清单）。工作流见 Issue #42：Haiku 只挑 UI 问题，DeepSeek 按规范实现对照版，不评审业务规则。
- 参考对象仅限界面本身，没有引入外站视觉；规范中的数值可直接落到 WXSS/TS token。

## 拆解

- **色彩修正**：`--ink-tertiary #8C8A84 → #6A6862`（在 `#EFECE5` 上 4.6:1）；橙色文字统一 `#B4400A`（4.8:1），`#F26522` 不再作正文；主按钮定为橙面 + `#1A1A19` 黑字（5.5:1）；成功文字 `#15803D`；员工端 muted `#71717A → #5B5B63`。
- **字号阶梯**：建立 12 级阶梯，正文 ≥12px（建议 13px），条款正文 12.5 → 15px，说明 11 → 12px，`code-tag` 9.5 → 11px，去掉 9–11px 的过小字号。
- **触控与表单**：所有可点元素 ≥44×44（含轮播点、Sheet 关闭、座位格、互锁键、政策行），输入框 34/38 → 44px，焦点环 2px `#B4400A`，禁用态不再只用 opacity。
- **结构与动效**：首页轮播下移并单卡化（172 → 112px，5s 自动、手操后暂停 30s）；每屏只保留一个实心橙主按钮；阴影收敛为 E0–E3 + pressed 五类；时长收敛为 5 档，仅保留 `ease-hardware` 与 `spring`；`prefers-reduced-motion` 下关闭轮播与 LED 呼吸。
- **语义与安全区**：Sheet 补 `role="dialog" aria-modal`、焦点圈定、下滑关闭、禁止嵌套；`div onclick` 全部改 `button`；Tab/Sheet/结算栏接入 `env(safe-area-inset-bottom)`，顶部按微信胶囊实测宽度避让。
- **可复用 tokens**：对比度验收表、12 级字号、44px 热区、E0–E3 阴影。已摘要进 `tokens/haiku-spec.json`。

## 试做

分支 `feat/m4-0j-ui-spec-demo`（commit `a17a904`，PR #44 CLOSED 未合并，Issue #42 CLOSED）。新增规范文档与 `customer-braun-ui-spec-demo.html`：保留全部功能、页面与 Bento 布局，只落地纯 UI/交互项——对比度、字号、热区、阴影 token、轮播层级、Sheet 语义、安全区；原 `customer-braun-demo.html` 不动，方便逐屏对照。Demo 仍为零外部 CDN 的自包含单文件。

## 结论

**rejected。** Owner 在 2026-12-28 明确不采用 Haiku 规范版，继续使用原博朗拟物风。原因不是规范里的条目全部无效，而是它是一次「整版重做」：只修 UI 毛病（对比度、字号、热区、阴影、轮播、Sheet、安全区），既没有改业务逻辑，也没有改价格规则，收益不足以推翻已定稿的视觉方向与实体交互。可复用的部分应拆开吸收：`#6A6862` 三级文字、`#B4400A` 橙色文字、44px 热区与 `reduced-motion` 开关值得直接进生产 token；不要照搬它的整页布局与轮播改版。
