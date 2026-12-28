# 底部 Tab 导航

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.tab-bar`、`.tab-btn`、`.home-indicator`
- 证据位置：CSS 约 L1944–1985；标记约 L3342–3360；图标描边约 L477。

## 提取说明
结构、图标路径、padding 与颜色原样提取，类名简化为 `braun-tabbar` / `tab`。demo 增加了内容面板切换脚本，用来验证选中态。

## 使用边界
- 原稿固定四项：首页、选座、控制、我的；不是可配置的通用 Tab 组件。
- 没有处理 iOS 安全区变量，只用了固定 20px 内边距。
- 员工模式另有独立顶栏，不要混用。
