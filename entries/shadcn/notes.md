# shadcn/ui · New York / Zinc

## 参考

- shadcn/ui 官方 New York 风格与 Zinc 基础色：`background #FFFFFF`、`foreground #09090B`、`muted #F4F4F5`、`border #E4E4E7`、`primary #18181B`，暗色主题整体反转。公开参考：[shadcn/ui Components](https://ui.shadcn.com/docs/components)。
- 组件解剖：Card / Button / Badge / Tabs / Sheet / AlertDialog / Input / Switch / Sonner Toast，全部 1px 边框、`shadow-sm`、`rounded-lg`。
- StudyRoom 的 Bento 信息结构（PR #31）与员工模式需求（门店切换、手机号找顾客、停单、赠卡）。

## 拆解

- **色彩**：Zinc 中性灰阶，强调色就是近黑 `#18181B`，危险 `#DC2626`，成功 `#16A34A`，警告 `#D97706`；不使用品牌橙。
- **形状**：`--radius 8px`、卡片 12px、Bento 15px；边框 1px，阴影只有 `0 1px 2px rgba(0,0,0,.05)`。
- **排版**：系统无衬线，标题 15–20px / 600，正文 13–14px，muted 文字 `#71717A`；数字用 tabular-nums。
- **组件**：Tabs 用于日期/区域，Sheet 用于选座确认与时间滚轮，AlertDialog 用于退订，Switch 用于开灯，Sonner 用于轻提示；Light/Dark 一键联动。
- **布局**：Bento 2 列，首屏单卡纵向轮播 + 1+1 核心大卡 + 2 列推广位；员工模式在同一小程序内切换，顶部保留「返回顾客端」。
- **可复用 tokens**：完整 Zinc 明暗两套、8/12/15 圆角、组件状态与焦点环。已整理为 `tokens/shadcn-zinc.json`。

## 试做

两版：

1. `feat/m4-0d-customer-shadcn-demo`（PR #29 CLOSED）——初版 5 视图，左侧 375px 手机模型，右侧 Zinc token 速览与 `weapp-tailwindcss` 落地说明。
2. `feat/m4-0h-customer-shadcn-compare`（PR #38 CLOSED）——完整 New York/Zinc Bento 对照版，顾客端 + 同小程序员工模式，组件与业务交互更完整。

两版都零外部 CDN、单文件自包含，并通过 375px 无横向溢出与控制台零错误检查。

## 结论

**experiment，未用于顾客端定稿。** 优点是工程确定性：组件边界清楚、状态齐全、明暗主题现成，落到小程序自定义组件最省力；缺点是视觉上「通用 SaaS」，与自习室想要的暖、安静、实体感相反。可复用的部分：Zinc 明暗 token、AlertDialog/Sheet 的语义结构、员工端的高密度表单与表格样式；不要照搬到顾客端首页——它会把品牌拉回通用后台。
