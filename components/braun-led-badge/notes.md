# LED 状态徽章

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.led-pill`、`.led-dot`、`.led-dot.green`、`.led-dot.off`
- 证据位置：CSS 约 L432–472；控制中心页使用处约 L3094–3097（`#ctrlStatusPill`）。

## 提取说明
徽章与圆点样式原样提取，三态命名沿用原稿的 `POWER ON` / `CONNECTED` / `STANDBY`。新增 `prefers-reduced-motion` 关闭呼吸动画。

## 使用边界
- 原稿用橙色表示「通电运行中」，绿色表示连接正常；不要按常规语义反转。
- 只适用于短状态，不适合长文案或多行。
- 呼吸动画周期 2.4s，节奏偏慢，是有意贴近硬件指示灯。
