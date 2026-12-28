# Design tokens

跨案例可复用的设计令牌，按来源分文件。每个文件保持「来源 + 分层 token + 使用备注」的结构，方便直接复制到 CSS 变量、WXSS 或 Tailwind 主题。

| 文件 | 来源 | 可复用程度 |
| --- | --- | --- |
| `braun.json` | 博朗拟物风定稿 | 高：机身/面板/键帽/橙色语义 |
| `space-keycaps.json` | SpaceDesign 键帽试验 | 中：互斥选择键帽材质 |
| `bento-minimal.json` | Bento + Minimalism | 中：栅格与信息层级 |
| `neumorphism.json` | Neumorphism 探索 | 低：仅双阴影参数 |
| `shadcn-zinc.json` | shadcn/ui 对照版 | 高：员工端/后台组件令牌 |
| `haiku-spec.json` | Haiku 规范（被拒） | 中：对比度与可访问性修正 |

约定：颜色写十六进制或明确的 `rgba()`；尺寸带单位；阴影写完整 `box-shadow` 值；每条备注说明「适合 / 不适合」的边界，而不只是好看。
