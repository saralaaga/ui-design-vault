# StudyRoom 设计资产来源与时间线

本文记录 `ui-design-vault` 首批资产的原始出处、分支、PR 与证据状态。所有结论都尽量绑定到 commit 或 PR；找不到原文的，明确标注「待确认」。

## 仓库与路径

- GitHub：`saralaaga/StudyRoom`，本地：`/Users/macmima1234/Coding/StudyRoom`
- 设计资产目录：`docs/design/`
- 设计规范：`docs/design/ui-design.md`
- 审查报告：`/Users/macmima1234/orca/workspaces/StudyRoom/trout/demo-review-report.md`

## 分支与提交

| 资产 | 分支 / commit | 状态 | 说明 |
| --- | --- | --- | --- |
| 博朗拟物风定稿 | `main` · `cad2ebe` → `8a41a04` | adopted | PR #31、#32、#34、#43 已合并 |
| Haiku UI 规范版 | `feat/m4-0j-ui-spec-demo` · `a17a904` | rejected | PR #44 CLOSED，Issue #42 CLOSED；owner 2026-12-28 明确不采用 |
| SpaceDesign 橘壳键帽 | `feat/seat-page-space-keys-demo` · `ddcd675` | try / pending | 已 push，未合并，等待 owner 视觉确认 |
| Bento + Minimalism | `origin/feat/m4-0d-customer-minimal-bento-demo` · `123fede` | merged preview | PR #31 MERGED；后被博朗方向取代 |
| Neumorphism + Bento | `feat/m4-0d-customer-neumorphism-demo` · `618051a` | closed | PR #30 CLOSED；否决原话待补 |
| shadcn/ui 初版 | `feat/m4-0d-customer-shadcn-demo` · `30a0daf` | closed | PR #29 CLOSED |
| shadcn/ui Bento 对照 | `feat/m4-0h-customer-shadcn-compare` · `f2b92f0` | closed | PR #38 CLOSED |
| 设计语言预览 | `feat/m4-0d-customer-design-preview` | closed | PR #27 CLOSED，`customer-design-preview.html` |
| Gemini 3 套提案 | `feat/m4-0d-gemini-proposals` | closed | PR #28 CLOSED，`customer-design-proposals.html` |

## 关键时间点

- 2026-12-25：Bento、Neumorphism、shadcn 三套方向探索（PR #29/#30/#31 同日）。
- 2026-12-26：博朗功能主义首版 `cad2ebe`；PR #31 合入 Bento。
- 2026-12-27：博朗实体键帽与互锁键组打磨，PR #32、#34、#43 合入；Haiku 规范版 `a17a904` 与 PR #44 创建；shadcn Bento 对照版 PR #38。
- 2026-12-28：SpaceDesign 键帽移植 `ddcd675`；owner 明确拒绝 Haiku 规范版，继续博朗方向。

## 证据缺口

- Neumorphism 与 shadcn 的 PR 只有 CLOSED 状态，仓库内没有 owner 的逐条否决理由。两者的「为什么没选」只能从后续定稿方向推断，未写成 owner 原话。
- SpaceDesign 参考页是 owner 提供的 HTML/CSS 片段，没有公开 URL；本库只引用其配色与键帽参数，不复制原页面。
- 博朗定稿的 `--ink-tertiary #8C8A84` 对比度不足 4.5:1，是已知问题；Haiku 规范给出了修正值，但规范整版被拒，修正尚未合入 main。
