# 博朗橙主操作键

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.btn-orange` / `.btn-orange.sm` / `.btn-orange.full`
- 证据位置：CSS 约 L539–573；首页「立即核销」约 L2964；门禁「启动门禁」约 L3117；底部「确认支付」约 L3365。

## 提取说明
样式为原样提取，类名改为 `braun-cta` 以便单独引用；没有改动颜色、阴影和位移。demo 增加了一个演示 toast，只用于证明按钮可点击，不属于组件本身。

## 使用边界
- 原 demo 把它当作全页唯一橙色触发器；批量列表里堆叠多个会破坏层级。
- 原稿没有提供 loading 态，也没有图标尺寸规范，这些状态待确认。
- 组件没有内置键盘事件，依赖原生 `<button>` 的默认行为。
