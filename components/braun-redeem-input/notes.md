# 核销码输入行

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.input-field`、`.redeem-row`、`.btn-orange`
- 证据位置：CSS 约 L1853–1873、L539–572；核销抽屉模板约 L4870–4878；`redeemVoucher()` 约 L4758–4770。

## 提取说明
输入框、核销按钮与校验文案原样提取；按钮样式是 `.btn-orange` 的子集（去掉 hover 之外未使用的修饰）。校验逻辑保持原规则（trim 后长度 ≥ 6）。

## 使用边界
- 前端校验只用于即时反馈，真实券码必须服务端核销。
- 原 demo 会在抽屉打开时预填 `MT2026889901`，这里刻意不预填。
- 成功文案里的「+4.0 小时」来自原 demo 的模拟入账，不是产品规则。
