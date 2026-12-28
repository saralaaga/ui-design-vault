# 米白实体键帽按钮

## 来源
- 案例：`braun-final`（accepted）
- 原文件：`entries/braun-final/demo.html`
- 选择器：`.btn-key`、`.btn-key.sm`、`.btn-dark`、`.btn-danger`
- 证据位置：CSS 约 L575–673；选座时间条的「修改 ▾」约 L3057；卡包「选购新卡 →」约 L3176；退订抽屉。

## 提取说明
三种材质均原样提取，统一为 `braun-key` + `.dark` / `.danger` 修饰类。危险态的 hover 渐变是提取时补的，原 demo 没有该状态。

## 使用边界
- 原稿没有 loading / 长按 / 选中态；不要自行假设。
- 键帽依赖 4px 底边营造厚度，容器需要预留底部空间，否则会被裁切。
- 深色变体只保证在 `#232321` 附近的深色底上可读，其他底色需另行验证。
