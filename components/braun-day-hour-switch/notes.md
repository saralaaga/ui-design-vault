# 按天 / 按小时互锁开关

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.interlock-bank`、`.interlock-key`、`.mode-switch`、`.readout-bar`
- 证据位置：CSS 约 L871–1018；选座页模式行约 L3038–3046；读数条约 L3048–3056。

## 提取说明
按键、拨杆与读数条的视觉原样提取。原稿通过 `setWheelMode('day' | 'hour')` 操作多个 DOM 节点；提取版合并为一个 `setMode()` 状态机，属于最小行为适配。

## 使用边界
- 只有两档，不是通用多选组件。
- 读数文案（今天 12/26、起止时间）依赖业务状态，demo 里是示意值。
- 拨杆尺寸 48×24 是触摸目标，但视觉高度较小；移动端建议外层再包一层至少 44px 高的点击区。
