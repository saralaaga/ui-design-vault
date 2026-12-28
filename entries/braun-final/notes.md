# 博朗拟物风 · 定稿

## 参考

- Dieter Rams 的「Less, but better」与 Braun 硬件语言：收音机、计算器、吹风机的哑光机身、嵌缝、实体按键、单一强调色。公开参考：[Vitsœ · Dieter Rams](https://www.vitsoe.com/us/about/good-design)、[Braun Design](https://www.braun.com/en-us/design)。
- StudyRoom `docs/design/ui-design.md` 的暖米色画布 / 深墨 / 珊瑚体系，以及 PR #31、#32、#34、#43 的评审记录。
- 业务场景：24 小时无人自习室的顾客端小程序，需要「安静、可信、像一台实体设备」的感受，而不是营销官网。

## 拆解

- **层级**：机身 `--chassis #D8D3C8` → 面板 `--panel #E6E2D8` → 卡面 `--surface #EFECE5` → 凹槽 `--recessed #CBC5B9`，由外到内逐层变亮或变暗，用 1px 嵌缝 `--line #C7C2B6` 分隔。
- **颜色**：唯一强调色博朗橙 `#F26522`，只用于主行动、当前选中和实时 LED；同一屏实心橙不超过两处。文字用 `--ink #1A1A19` / `--ink-secondary #5C5B57`。
- **材质与阴影**：键帽 = 顶部高光倒角 + 底部 3–7px 暖灰实体侧壁（`0 4px 0 #B0A99B`）+ 外部柔和漫射影；按下时 `translateY(2.5–3px)` 并收紧侧壁，形成真实下陷。面板本身不加柔光。
- **排版**：展示字体 `DIN Alternate / Rockwell / American Typewriter` 回退到 Georgia 与宋体，正文用系统无衬线；金额与倒计时统一 `tabular-nums`。
- **结构**：375px 基准的 2 列 Bento，编号（01/02/03）+ 标题 + 操作三段式；卡片圆角 8px，键帽 6px，间距 10px，动效 160/240/320ms，缓动 `cubic-bezier(.22,1,.36,1)`。
- **可复用 tokens**：机身/面板/凹槽四级灰、唯一橙、实体投影壁、键帽位移与时长。已整理为 `tokens/braun.json`。

## 试做

从 2026-12-26 的 `cad2ebe` 首版开始，连续迭代：`2f035f7` 实体按键与复古字体、`279a2d2` 硬件倒角与点阵格栅、`1ac0289` 影棚光与凹陷阴影、`8a41a04` 文章/政策子页与卡包归并。最终产物是约 200KB 的自包含 HTML（内联 CSS/JS、内联 SVG、零外部字体与 CDN），含顾客端 4 个 Tab 与员工模式。PR #31 合入 Bento 首页，PR #32 合入键帽与互锁键组，PR #34、#43 补齐文章页与 M3-5 状态机。

## 结论

**accepted / final。** 它在「安静、可信、有实体感」这个目标上最完整：材质与交互同源，橙色有明确语义，Bento 能承载不同优先级的信息。适合复用到需要触感与信任感的预约/零售/硬件控制界面。不要照搬的部分：实体阴影在密集表格与后台里会显得笨重；原版 `--ink-tertiary #8C8A84` 对比度仅 2.9:1，不应继续用于小字号（该问题在 Haiku 规范里有修正建议，但规范版整体被拒，见 `haiku-ui-spec`）。
