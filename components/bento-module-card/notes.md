# Bento 模块卡

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.bento-grid`、`.module`、`.module.matte`、`.module.dark-unit`、`.module.clickable`、`.span-2`
- 证据位置：CSS 约 L266–342；首页 Bento 网格约 L2948–3020；控制中心 2x2 矩阵约 L3090–3170。

## 提取说明
三种材质与按压态原样提取，类名统一为 `bento-module`。原稿使用 `.module.dark-unit`，这里改为更直白的 `.dark`。

## 使用边界
- 原稿只提供外观，不包含数据加载、空态或骨架屏。
- 深色卡片中的 LED、按钮、文字都需要单独处理，不存在自动反色。
- 网格依赖父容器宽度；在窄于 300px 的容器里，单卡内容可能溢出。
