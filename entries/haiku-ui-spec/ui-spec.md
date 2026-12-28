# 《customer-braun-demo.html》UI 设计规范与改造清单

> 适用文件：`docs/design/customer-braun-demo.html`（顾客端 Braun 拟物功能主义 + Bento Grid；员工模式 shadcn/ui Zinc）
> 单位约定：本文 px 以 375 设计宽为准，换算 750rpx 时 **1px = 2rpx**。所有数值可直接写进 WXSS 变量或 TS token 文件。

---

## 0. 总则

- 顾客端 = **实体硬件**：浅暖灰哑光面板、1px 嵌缝、实心投影壁、唯一博朗橙。橙色只用于「当前可执行的主要动作 / 当前选中态 / 实时 LED」，页面上同时出现不超过 2 处实心橙色。
- 员工端 = **扁平信息系统**：保留 shadcn Zinc 的 1px 边框 + 无投影语言，仅通过 docker 入口（我的→员工入口）切换，视觉上必须与顾客端明确区分，不允许混用橙色与实心投影。
- 两套体系共用：375 宽、12px 页边距、44px 触控热区、安全区、动效 token。

---

## 1. 视觉设计 Tokens

### 1.1 色彩体系

**结构与面板（由外到内）**

| Token | 值 | 用途 |
|---|---|---|
| `--chassis` | `#D8D3C8` | 最外层机身底色（导航/页底背景） |
| `--panel` | `#E6E2D8` | 面板底、Tab Bar、Sheet 底 |
| `--panel-grad` | `linear-gradient(155deg,#F1EEE8 0%,#E4E0D6 55%,#D8D3C7 100%)` | 手机壳、Sheet、哑光模块 |
| `--surface` | `#EFECE5` | 卡片内凹槽、列表底、输入容器 |
| `--surface-bright` | `linear-gradient(158deg,#FCFBF8 0%,#F0ECE3 58%,#E4DFD4 100%)` | 实体模块/实体卡面 |
| `--recessed` | `#CBC5B9` | 凹槽内底（轨道、占用座位、不可用） |
| `--line` | `#C7C2B6` | 内部分隔线 1px |
| `--line-strong` | `#B0A99B` | 外轮廓 1px、控件描边 |
| `--bevel-wall` | `#B9B3A6` | 实心投影壁（`0 Npx 0`） |
| `--ink` | `#1A1A19` | 主文字、**唯一的硬阴影色** |
| `--ink-secondary` | `#5C5B57` | 次级文字、说明 |
| `--ink-tertiary` | → **改为 `#6A6862`** | 标签、编号、辅助信息（原 `#8C8A84` 对比度 2.9:1，不达标） |

**橙色（唯一强调色）**

| Token | 值 | 用途 |
|---|---|---|
| `--orange` | `#F26522` | 实体面：主按钮面、LED、选中指示、进度指针 |
| `--orange-hover` | `#E05818` | 桌面上按住/悬停（小程序可省略） |
| `--orange-wall` | `#B4400A` | 主按钮实心投影壁 `0 4px 0`；**文字/图标用的橙**（在 `#EFECE5` 上 4.8:1） |
| `--orange-wash` | `rgba(242,101,34,.10)` | 橙色 8–12% 透明底（tag 底、进度填充） |
| `--orange-ink` | `#B4400A` | 橙色文字链接、条款编号、激活态文字（替代直接使用 `#F26522` 作正文） |

**深色单元（深墨对比模块、实体黑卡、员工暗色主题）**

| Token | 值 |
|---|---|
| `--dark-hi / mid / lo` | `#353532` / `#242422` / `#181816` |
| `--dark-ink` | `#F7F6F2` |
| `--dark-muted` | `#B4B2AA`（在 `#242422` 上 7.4:1） |
| `--dark-wall` | `#0F0F0E` |

**语义色**

| Token | 值 | 说明 |
|---|---|---|
| `--success-fill` | `#16A34A` | 仅用于 LED 圆点、进度环瞳孔，**不做文字**（白底 3.3:1） |
| `--success-ink` | `#15803D` | 成功文字/徽标（白底 5.0:1） |
| `--danger-fill` | `#C41E1E`（wall `#7C1515`） | 危险按钮面 |
| `--danger-ink` | `#B91C1C` | 危险文字（白底 6.4:1） |
| `--warn-ink` | `#B45309` | 警告徽标（白底 5.9:1） |

**对比度验收表（WCAG 2.1 AA：正文 ≥4.5:1，大号文字/图形 ≥3:1）**

| 前景 / 背景 | 比值 | 结论 |
|---|---|---|
| `#1A1A19` / `#EFECE5` | 14.8 : 1 | AAA |
| `#5C5B57` / `#EFECE5` | 5.7 : 1 | AA |
| `#6A6862` / `#EFECE5`（新 tertiary） | 4.6 : 1 | AA（最低限） |
| `#8C8A84` / `#EFECE5`（旧 tertiary） | 2.9 : 1 | ❌ 禁止用于 ≤18px 文字 |
| `#B4400A` / `#EFECE5` | 4.8 : 1 | AA，橙色文字唯一可用色值 |
| `#F26522` / `#EFECE5` | 2.7 : 1 | ❌ 不得作为正文/链接文字 |
| 白 `#FFFFFF` / `#F26522` | 3.1 : 1 | ⚠ 仅图形/大号(≥18.66px 粗体) 可用 |
| 白 `#FFFFFF` / `#C9480C` | 4.8 : 1 | AA，可作为主按钮深底 |
| `#1A1A19` / `#F26522` | 5.5 : 1 | AA —— 推荐主按钮黑字方案 |
| `#B4B2AA` / `#242422` | 7.4 : 1 | AAA |
| 员工 `#71717A` / `#F4F4F5` | 4.4 : 1 | ⚠ 边缘不达，改为 `#5B5B63` |

> 结论：主按钮二选一并在全站统一 —— **A 方案（推荐）** 橙面 + `#1A1A19` 字（5.5:1）；**B 方案** 橙面渐变底压到 `#C9480C` + 白字（4.8:1）。

### 1.2 字体族

- `--font-display`：`"DIN Alternate","Roboto Condensed","PingFang SC",sans-serif`（标题、按键刻字、标签；字距 `0.01em`，标题数字 `tabular-nums`）
- `--font-sans`：`-apple-system,"PingFang SC","Helvetica Neue",sans-serif`（正文）
- `--font-mono`：`"SF Mono","Menlo","American Typewriter",monospace`（编号 `01 / REDEEM`、倒计时、价格、序列号；必须 `font-variant-numeric: tabular-nums` 防跳动）
- 小程序落地：display 字体不可依赖系统 DIN，iOS 无 Android 无；改用 `wx.loadFontFace` 加载子集（仅 0-9、A-Z、`¥ · /`），失败回退系统黑体，**不得因此改变字号阶梯**。

### 1.3 字号阶梯（12 级，替换现有 9–11px 的过小字号）

| Token | 字号 / 行高 | 字重 | 用途 |
|---|---|---|---|
| `text-micro` | 10 / 12 | 600 mono | 刻度标签、`OFF/ON` 刻字（**唯一允许 <12px，且仅限拉丁/数字，非关键信息**） |
| `text-tag` | 11 / 13 | 600 mono，字距 .11em | 编号、仓位代号、状态胶囊 |
| `text-caption` | 12 / 16 | 500 | 说明辅助文字、表单提示 |
| `text-body` | 13 / 18 | 400 | 正文、列表副标题 |
| `text-body-strong` | 13 / 18 | 600 | 列表主文字、条款小标题 |
| `text-label` | 13 / 16 | 700 display | 按键刻字、Tab 文字 |
| `text-title-sm` | 15 / 19 | 700 display | 卡片小标题（原 14.5→15） |
| `text-title` | 18 / 22 | 700 display | 模块标题 |
| `text-article` | 15 / 26 | 400 | 长篇条款正文（原 12.5/1.72→放大，长文必须 ≥15px） |
| `text-readout` | 34 / 36 | 600 mono | 倒计时、大数字（原 26 用于时间） |
| `text-card-title` | 16.5 / 21 | 700 display | 轮播卡标题 |
| `text-price` | 22 / 26 | 700 mono | 结算价格 |

**硬性规则**：中文正文/说明 **不得小于 12px**；关键信息（价格、时间、错误提示、按钮）**≥13px**；长文阅读区 ≥15px。

### 1.4 圆角

| Token | 值 | 对象 |
|---|---|---|
| `--r-2` | 2px | 挂钩、大括号边线 |
| `--r-3` | 3px | 刻度条、徽标、小指示 |
| `--r-4` | 4px | 胶囊状态、Toast、PIN 格 |
| `--r-key` | 6px | **所有按键类**（btn-key / orange / dark / pill / seg / 输入框） |
| `--r-7` | 7px | 互锁按键槽外框 |
| `--r-panel` | 8px | Bento 模块、实体卡容器、卡片式列表 |
| `--r-10` | 10px | 实体卡（physical-card） |
| `--r-sheet` | 16px 16px 0 0 | 底部抽屉 |
| `--r-full` | 999px | Switch 轨道、LED 圆点、员工徽标 |

### 1.5 阴影 Elevation（由实心投影壁 + 柔光两层构成）

**统一约束**：离地高度用「实心壁 `0 Npx 0`」表达，环境用柔光；所有阴影色只允许 `rgba(42,38,30,α)`（暖黑）与 `rgba(255,255,255,α)`（高光），**禁止纯黑 `#000`**。

```
E0 贴地/凹槽（无投影）
  box-shadow: inset 0 2px 4px rgba(42,39,33,.14), inset 0 -1px 0 rgba(255,255,255,.7);

E1 贴合层（信息卡、列表项、只读卡）
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.90),
    inset 1px 0 0 rgba(255,255,255,.60),
    inset 0 -1px 0 rgba(42,38,30,.08),
    0 1px 0 #C4BEB2,
    0 4px 10px rgba(42,39,33,.06);

E2 实体模块（默认 Bento module / 实体卡 / 按钮 idle）
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.94),
    inset 1px 0 0 rgba(255,255,255,.65),
    inset 0 -1px 0 rgba(42,38,30,.08),
    inset -1px 0 0 rgba(42,38,30,.06),
    0 3px 0 #B9B3A6,
    0 10px 22px rgba(42,38,30,.16),
    0 3px 6px rgba(42,38,30,.10);

E2-pressed 按压态（E2 收缩，translateY +1~3px）
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.72),
    0 1px 0 #B9B3A6,
    0 4px 10px rgba(42,39,33,.05);

E3 浮层（Sheet、Toast、底部结算栏、深色大卡）
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.88),
    0 -12px 32px rgba(42,39,33,.14),
    0 -3px 8px rgba(42,39,33,.08);
  -- 深色单元用：inset 0 1px 0 rgba(255,255,255,.18), 0 3px 0 #0F0F0E,
               0 12px 26px rgba(20,19,17,.28), 0 4px 8px rgba(20,19,17,.16)
```

层级规则：一屏内 E3 ≤ 2 个（Sheet 与 Toast 互斥时只出现一个）；同一次级不得混用 E2 与 E1 表达同一语义；深色单元一律 E2 深色专版。

### 1.6 渐变使用原则

1. 只用于**物理面本身**：面板/键帽/卡片 155°–180° 三档「上亮→中本色→下暗」，角度固定 **155°（卡面）/180°（键帽）**，不允许对角线随布局翻转。
2. 渐变亮度差 ≤ 12%（如 `#FDFCFA → #E2DDD2`）；禁止彩色渐变，唯一例外是主按钮（橙 3 档）与 LED 光晕（径向）。
3. 凹槽/轨道 = **反向**（上暗下亮），内侧用 `inset` 阴影，禁止再加渐变。
4. 禁止渐变文字、渐变分割线、多色渐变背景。
5. 暗色单元渐变 `#353532 → #181816`，高光只留在 `inset 0 1px 0 rgba(255,255,255,.18)`。

### 1.7 间距节奏（4pt 网格，只允许下列值）

`0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32`

- 页面左右内边距：**12px**；垂直模块间距 `--gap: 10px`；模块内 padding **13px**（L1 14px，L3 10/12px）
- 卡片与标题间距 8px；标题与说明 4px；行内图标 gap 5–6px
- 列表行内边距 10px；分隔区块上下 10–12px
- 底部 Tab 7/4/20px；Sheet 12/16/26px；Checkout 10/14/22px
- 禁止出现 3/5/7/9/11/13/15/17/18px 等非 token 值（现有代码里 5.5、6.5、7.5、13、11、9、2.5 需收口）

---

## 2. 组件规范

### 2.1 实体阴影按钮（btn-key / btn-dark / btn-danger）

- 高度：**36px（sm 30px）**；视觉高度≠热区，**热区一律 44×44 起**（见 §5.2）。
- 面：`linear-gradient(180deg,#FDFCFA 0%,#EFEBE2 58%,#E2DDD2 100%)`；描边 1px `#B5AFA2`；圆角 6px；字 `text-label`（13/16, 700 display）。
- 阴影：E2 + `0 4px 0 #B0A99B`（按钮壁比模块壁再厚 1px，体现可按下）。
- 按压：`translateY(3px)` + 阴影收缩为 `0 1px 0 #B0A99B, inset 0 2px 5px rgba(0,0,0,.20)`，**时长 95ms**。
- 禁用：`opacity .38` + 无位移 + `aria-disabled`；不得只靠颜色区分。
- dark 变体：面 `#3D3D39→#1A1A18`，壁 `#0D0D0C`，字 `#F7F6F2`；danger 变体：面 `#E23232→#A81717`，壁 `#7C1515`，字白。
- 变体只做 3 种尺寸：`sm(30) / md(36) / lg(44)`，全宽用 `.full`。

### 2.2 博朗橙主按钮（btn-orange）

- 面：`linear-gradient(180deg,#FF833D 0%,#F26522 58%,#DF5310 100%)`；描边 1px `#C9480C`；壁 `0 4px 0 #B4400A`；环境 `0 8px 16px rgba(180,64,10,.32), 0 3px 6px rgba(35,32,27,.18)`。
- 文字：**采用 A 方案 `#1A1A19`，700，14/16，字距 .04em**（5.5:1）；若坚持白字，面底部必须压到 `#C9480C` 且字号 ≥15px/700。
- 按压：`translateY(3px)` + `0 1px 0 #B4400A, inset 0 2px 5px rgba(70,20,0,.28)`，95ms。
- 用法：**每屏最多 1 个实心橙主按钮**（结算栏的「确认支付」不与该屏其他橙钮同屏）。四处现存的「卡片内嵌小橙钮」需降级为 `btn-key`，仅保留一个。
- 禁用态：面变 `--recessed`、字 `#6A6862`、无壁、无位移（不要用 opacity 做禁用）。

### 2.3 机械互锁按键组（interlock-bank / seg-switch / pill 组）

- 槽：`background:#C9C3B6; border:1px solid #ABA496; border-radius:7px; padding:4px 4px 7px;`
  `box-shadow: inset 0 3px 6px rgba(35,32,27,.22), inset 0 -1px 0 rgba(255,255,255,.72)`。
- 键：高 30px（≥44 热区用透明 `::after` 扩展），圆角 5px，键面同 btn-key，`transform: translateY(-1px)` 表示未按（浮起）。
- **按下/选中态**：`translateY(+2.5px)`，面 `#D9D4C8→#CFC9BC`，阴影 `inset 0 3px 6px rgba(35,32,27,.24), inset 0 -1px 0 rgba(255,255,255,.45), 0 1px 0 #B0A99B`，左侧 5px 橙点 `#E85D04` + `0 0 5px rgba(232,93,4,.5)`。
- 时序：按下 190ms `cubic-bezier(.34,1.45,.64,1)`（回弹），回位 180ms `cubic-bezier(.22,1,.36,1)`。
- 语义：`role="radiogroup"` / 每个键 `role="radio" aria-checked`；至少一个必选（互斥），不得出现"全未选"。
- 变体：`interlock-bank`（2–4 项，等分 `grid-auto-columns:1fr`）、`seg-switch`（4 项等分 + 底部槽）、`pill-row`（可横向滚动，左右溢出 4px 渐隐提示）。

### 2.4 Switch（mech-switch / mode-switch）

- 轨道 56×26（`mech-switch`）/ 48×24（`mode-switch`），圆角 full，凹槽底 `#C8C2B5` + `inset 0 3px 6px rgba(35,32,27,.24)`。
- 滑钮：20×20 圆，面 `linear-gradient(180deg,#F9F8F4,#DFDBD1)`，`0 2px 5px rgba(42,39,33,.22), inset 0 1px 1px rgba(255,255,255,.9)`。
- 开启：轨道转 `#232321`，滑钮转橙渐变 `#FF7A33→#E85D04`，`0 2px 6px rgba(232,93,4,.42)`，位移 `translateX(30px)`（mode-switch 为 24px）。
- 轨道内刻字 `OFF/ON` **8px 拉丁只读标签**，仅作辅助，语义必须由 `role="switch" aria-checked` + 相邻文字承担。
- 动效：位移 220ms `ease-hardware`；按压时滑钮宽度 +3px（"抓握拉伸"）→ 松开复位。
- 热区：整行可点，且行高 ≥44px。

### 2.5 卡片 / 实体卡

- **Bento 模块**：底 `--surface-bright`，1px `#C2BCB0`，圆角 8px，padding 13px，E2。`matte` 变体改 `--panel-grad` + 壁 `#B5AFA2`；`dark-unit` 变体见 §1.1；`clickable` 态按压 `translateY(1px)` → E2-pressed。
- **实体卡（physical-card / braun-pass / pass-unit）**：min-height 168/152px，padding 20/16px，圆角 10/8px；黑卡 `#242422→#1B1B19` + `inset 0 1px 0 rgba(255,255,255,.16), 0 14px 28px rgba(26,26,25,.15)`；浅卡 `#F7F5F0→#ECE8DF` + `0 12px 26px rgba(42,39,33,.08)`。卡面内部结构固定三段：**编号/序列号（顶）→ 名称/读数（中）→ 刻度或条形码区（底）**。
- 卡面**不允许放正文段落**；说明类内容一律放卡下的 `card-manual`（底 `--surface-bright`，1px `--line`，圆角 8px，padding 15/16px，E1）。
- 选中态：1px `--ink` 边框 + `inset 3px 0 0 var(--orange)` 左侧橙条（列表项 `catalog-item / plan-option` 统一此规则）。
- 卡片最小高度矩阵：L1 168 / L2 104 / L3 56 / 轮播 148 / 实体卡 168 / pass 152。

### 2.6 Sheet / 抽屉

- 遮罩 `rgba(26,26,25,.28)`；面板底部圆角 16px，左右 0，padding 12/16/26（含安全区），`max-height:80%`，`--panel-grad`，E3。
- 结构：`handle(32×3, #B0A99B)` → `sheet-head`（标题 15/19 700 + 28×28 关闭键，热区 44）→ 内容。
- 动效：滑入 **280ms** `ease-hardware`；滑出 **240ms**；遮罩淡入 240ms。**必须支持下滑关闭（drag-to-dismiss，阈值 96px 或速度 >0.5px/ms），低于阈值回弹 240ms。**
- 语义：`role="dialog" aria-modal="true" aria-labelledby="sheetTitle"`；打开时焦点移入面板首个可聚焦元素，关闭后焦点回到触发元素；遮罩点击关闭；Esc/返回手势关闭。
- 禁止在 Sheet 内再开 Sheet（二级 Sheet 必须替换当前面板内容或进入子页）。

### 2.7 输入框（input-field / sh-input / PIN 格）

- 高度 44px（现 34–38 需改），圆角 6px，1px `--line-strong`，底 `--surface-bright`，文字 14/20，padding 0 12px，**占位符 `#6A6862`**。
- 焦点：`border-color:#1A1A19` + `outline:2px solid #B4400A; outline-offset:2px`（对比度 ≥3:1），并加 `inset 0 2px 4px rgba(42,39,33,.10)` 表示"被按入"。
- 错误：1px `#B91C1C` + 下方 12px 错误文案 + `aria-invalid="true" aria-describedby`（**错误不能只用颜色**）。
- PIN 显示格：34×44，圆角 4px，凹槽底 `#F9F8F4` + `inset 0 2px 4px`，字符 22/600 mono；逐位 220ms `translateY(5px)→0 + opacity`。
- 数字输入必须 `type="number"` / 小程序 `input type="number"`，并 `confirm-type="done"`。

### 2.8 Badge / Tag / 状态胶囊

| 类型 | 尺寸 | 样式 | 说明 |
|---|---|---|---|
| 编号 code-tag | 11px mono 600 .11em | 无底无框，`#6A6862` | 模块左上角 `01 / REDEEM`，**只做编号，不放信息** |
| LED 胶囊 led-pill | 高 22px | 底 `--surface`，1px `--line`，inset 凹，圆角 4px，含 7px 圆点 + 10px mono | 圆点状态：橙=进行中（呼吸 2.4s）、绿=完成、灰=关闭 |
| Promo 徽标 | 高 18px | 1px `#D95414`，字 `#B4400A`，底 `orange-wash`，圆角 3px，9px mono 700 | 唯一允许在卡片上出现的橙色描边元素 |
| 员工 sh-badge | 高 20px | 圆角 full，1px border，10px 600 | ok=绿墨/8%底，warn=琥珀墨/10%底，danger=红墨/8%底 |
| 工单徽标 ticket-badge | 高 20px | 1px `--line-strong`，`--ink-secondary` | 进度中改为 1px `--ink` |

**规则**：徽标文字 ≥11px（中文 ≥12px）；不得用纯色块承载状态而无文字；同一行徽标不超 2 个。

### 2.9 进度 / 刻度尺（tick-scale）

- 轨道高 18px，圆角 3px，底 `#C8C2B5` + `repeating-linear-gradient(to right, rgba(26,26,25,.30) 0 1px, transparent 1px 8px)`，内凹 `inset 0 3px 6px rgba(35,32,27,.22)`。
- 填充：`rgba(242,101,34,.12)` 12% 橙底 + 右侧 2.5px 实心橙指针 `border-right:2.5px solid #F26522` + `1px 0 6px rgba(242,101,34,.35)`，指针头部再叠 6×14 32% 橙块。
- 刻度标签：10px mono `#6A6862`，与轨道左右对齐 5 段。**必须标注数值，禁止只画线不给刻度**。
- 宽度变化 **320ms** `ease-hardware`；数值变化时指针平滑过渡，不允许跳变。
- 无障碍：`role="progressbar" aria-valuemin/max/now aria-label`；倒计时加上 `aria-live="off"` 防止每分钟刷屏。

### 2.10 底部结算栏（checkout-bar / seat-footer-bar）

- 高度 72px（含 22px 安全区），`linear-gradient(180deg,#F2EFEA,#EAE7E0)`，`border-top:1px solid #B0A99B`，E3 向上投影，`position:sticky/fixed`，z-index 25（低于 Sheet 40、高于内容）。
- 左：编号 11px + 价格 22/26 mono 700；右：唯一 `btn-orange`，高 44px，最小宽 148px。
- 内容区滚动到底时需额外 `padding-bottom: 88px`，防遮挡。
- 语义：`role="region" aria-label="结算栏"`；价格用 `aria-live="polite"` 播报变化。

### 2.11 导航类（wx-header / tab-bar / toast）

- 头部：状态栏 11px 600 + 导航行 44px；左「门店选择」或「返回」按钮热区 44×44；右侧**必须保留 87×32 的胶囊避让位**（`padding-right: 7px` 以上的安全距离）。
- Tab Bar：4 项等分，图标 16 + 文字 11px 600，未选 `#6A6862`，选中 `#1A1A19` + 顶部 2px 橙指示条（**不可只用颜色，选中项需加粗 + 指示条**）；项高 ≥48px。
- Toast：高 36px，圆角 4px，底 `--ink`，字 `#F7F6F2` 12px，`top: 96px`（避让头部），`role="status" aria-live="polite"`，展示 2s。

---

## 3. 布局与信息层级

### 3.1 375px Bento 栅格

```
容器：100vw，左右 padding 12px → 内容宽 351px
栅格：2 列 minmax(0,1fr)，gap 10px → 单列 170.5px
行节奏：row-gap 10px；模块 padding 13px；模块内边距 14/13/12/10 按 L1/L2/muted/L3
事件：span-2 = grid-column: span 2（全宽 351px）
```

- 使用 `repeat(2, minmax(0,1fr))` 防溢出；长文本一律 `min-width:0` + 截断规则（标题 1 行 ellipsis，说明 2 行 `-webkit-line-clamp:2`）。
- 一屏仅一种栅格，不嵌子网格（L1/L2/L3 通过 `min-height` 而非嵌套 grid 表达）。
- 断点：375 基准；≥414 时 `--gap:12px`，≤360 时 `--gap:8px`，模块 padding 不缩放。
- 使用 rpx 时：`padding:24rpx; gap:20rpx; radius 8px→16rpx`（建议全部走 rpx 并在 `375` 下等比）。

### 3.2 首页模块优先级与轮播下移

现状顺序：轮播（span-2，172px）→ L1×2（168px）→ L2×2（104px）→ L3×2（56px）。

**改造为**：
1. **L1 核心双卡置顶**（兑换 / 期限卡，各 168px）——首屏 0 滚动可见，是页面唯一橙色主按钮所在。
2. **轮播单卡下移至 L1 之后**：`span-2`，**单张卡高 112px**（去掉 148px 的双层叠放），改为横向单卡 + 底部 4 点分页（每点热区 44×44），或保留纵向但**只显示 1 张、隐藏 2 张堆叠**。轮播默认自动 5s 切换，用户手动操作后暂停 30s。
3. L2 次级双卡（选座 / WiFi，104px）。
4. L3 紧凑双条（视频 / 活动，56px）。
5. 若轮播无内容 → 整块折叠，`gap` 不残留空行。

视觉层级：L1 用 18px 标题 + 橙主按钮（并对深色卡用 `#F7F6F2` 标题）；L2 用 15px 标题 + 无按钮；L3 用 13px 文字 + 无标题；编号 `code-tag` 全页统一左上角，不参与层级竞争。

### 3.3 选座页

顺序：预约方式互锁键（span-2）→ 时间读数条（readout-bar，44px 高，整条可点）→ 快捷日 pill 行 → 区域 pill 行 → 座位图模块（span-2）。

- 座位格：4 列，gap 7px，单格 min-height 48px（现约 40px 偏小），内含座位号 12px mono 700 + 区域 10px（→改 11px）；选中态 `translateY(2px)` + 内凹 + 右上 6px 橙点（**状态不只靠橙点**，还需 `aria-pressed` + 边框加深）。
- 图例三种状态必须有文字标签（现已有，保留），色块 10→12px。
- 「确认选座」禁用态在未选座时可见且文本提示"请先选择座位"，不使用纯灰化不可读。
- 选座确认步进放 Sheet（bookConfirm），Sheet 内展示：座位、时间、价格、条款链接、主按钮。

### 3.4 订单控制中心

顺序：遥测卡（span-2，倒计时 34px + 刻度尺 + 元信息 + 签到行）→ 2×2 物理键矩阵（开门 / 照明 / 续时 / 结束）。

- 2×2 每格 `min-height:120px`，结构固定：`编号顶栏` / `标题 15px` / `说明 12px` / 操作件（按钮或 Switch，必须贴底对齐）。
- **唯一橙色「启动门禁」**在四格中作为主行动；「照明」用 mech-switch；「续时 / 结束」走 btn-key 或整格点击进 Sheet。
- 遥控卡与状态胶囊：LED 圆点 7px，呼吸 2.4s（仅进行中），文本必须写状态（`POWER ON`），不能只亮灯。
- 倒计时数字等宽 `tabular-nums`，宽度固定防抖动。

### 3.5 购卡中心 · 卡包 · 我的

- **购卡中心**：分类 `seg-switch` 4 等分 → 档位 `pill-row` → 实体卡预览（视觉焦点，居中，宽 = 内容宽 - 24px）→ `card-manual` 说明（价格行 22px + 规格表 13px/11px 两列，key 右对齐不换行）→ 条款入口（12px 橙色文字链接，用 `--orange-ink`）。底部 `checkout-bar` 常驻。
- **卡包**：顶部一行 `MY WALLET · N CARDS`（11px mono）+ 右上「选购新卡」`btn-key sm`；卡片列表纵向 gap 10，卡片高度 ≥ 120px，点击进详情（Sheet 或子页），不做就地编辑。
- **我的**：头像 40px 方角 6px + 用户名 15px + 手机号 11px mono；统计双卡用 22px 数字 + 11px 单位；入口行统一 `policy-list-row` 模板（26px 图标框 + 主 13px + 副 11.5px + `›`，行高 ≥ 52px，热区 ≥44）。

### 3.6 条款清单与文章页

- 列表行：`padding 12px 2px`，底部 1px `--line`，图标 26×26 圆角 5px，主 13.5/600，副 11.5/`--ink-secondary`，箭头 12px mono（→ 改 SVG chevron，视觉更稳）。
- 文章页：`article-doc` 容器 padding 16/15，标题 18/700 display，元信息 10.5px mono → **改 11px**；章节用「橙色编号 11px mono 700 + 标题 15/700」，正文 15/26（**长文必须放大**），段落间距 8px；`article-callout` 左 3px 橙条 + `--panel` 底，12px→14px/1.65。
- 章节编号橙色用 `--orange-ink`（`#B4400A`），不用 `#F26522`。
- 文章页头部返回键 + 标题并存，标题显示宽度 ≤ 200px 并省略。

### 3.7 员工模式（shadcn / Zinc）

- 覆盖全屏（`position:absolute; inset:0; z-index:60`），**保留 375 壳与微信胶囊**；字体、圆角（8px）、阴影（0）全部切到 shadcn 语言，不能继承顾客端的实心壁。
- 头部：48px，左侧「← 退出员工模式」按钮（高 32 → 热区 44），右侧角色/主题切换（`sh-icon-btn`）。
- 工具栏：`--sh-bg-muted` 底 + 1px 边框，门店 pill 横向滚动（高 28→32，热区 44）。
- 列表：`sh-row` 高 ≥48px，底部 1px 边框，右侧 badge + 操作按钮（高 30→36）。
- 底部 Tab 4 项 + 安全区；员工 Toast 走底部浮层（`bottom:68px`），与顾客端 Toast（顶部）位置区分。
- 暗色主题 token 沿用 Zinc：bg `#09090B` / card `#111113` / border `#27272A` / muted `#A1A1AA`。切换主题时 Sheet 与 Toast 同步换色（不能出现半白半黑）。
- 两套主题切换要有可见的「模式标识」——员工头部右侧「员工」徽标常驻，防止误操作。

---

## 4. 动效规范

| 场景 | 时长 | 缓动 | 属性 |
|---|---|---|---|
| 按键按压/回弹 | 95ms | `cubic-bezier(.22,1,.36,1)` | transform + box-shadow |
| 卡片按压 | 105–160ms | 同上 | transform ≤2px + box-shadow |
| 互锁键选中 | 190ms（按下）/180ms（阴影） | `cubic-bezier(.34,1.45,.64,1)` / `(.22,1,.36,1)` | translateY + 背景 |
| Switch 切换 | 220ms | `cubic-bezier(.22,1,.36,1)` | transform（滑钮） |
| 模块入场 | 240ms，stagger 35ms，最多前 8 项（≤245ms 总延迟） | `cubic-bezier(.22,1,.36,1)` | opacity 0→1 + translateY 8→0 |
| 刻度尺填充 | 320ms | `cubic-bezier(.22,1,.36,1)` | width |
| 轮播切换 | 380ms 位移 / 300ms 淡出 | `cubic-bezier(.22,1,.36,1)` | translateY ±108% + opacity |
| Sheet 进入 | 280ms | `cubic-bezier(.22,1,.36,1)` | translateY 100%→0 |
| Sheet 退出 | 240ms | 同上 | translateY 0→100% |
| Toast | 240ms in / 出 180ms | 同上 | opacity + translateY 8px |
| LED 呼吸 | 2400ms | ease-in-out，无限 | opacity 1→.62 |
| 脉冲环（门禁） | 1500ms | `cubic-bezier(.22,1,.36,1)` | scale .35→1.15，opacity .75→0 |
| 勾选绘制 | 360ms | 同上 | stroke-dashoffset |

**原则**
1. 所有位移都表现"物理行程"：按下是**向下**（translateY 正方向），复位向上；不允许 scale 弹跳（除互锁键回弹缓动外）。
2. 进入位移距离统一 8px；超过 8px 的只有 Sheet（100%）与轮播（±108%）。
3. 不允许同时动 transform 与 width（性能），刻度尺可只动 width。
4. `prefers-reduced-motion: reduce`：所有 duration 降到 `0.01ms`、迭代 1 次；**同时把轮播改为手动**，LED 呼吸改为静态常亮，入场动画直接显示（保留状态变化但不保留运动）；小程序用 `wx.getSystemInfoSync().enableReduceMotion` 或媒体查询 + JS 双保险。
5. 单屏同时进行的动画 ≤2 个；列表滚动时不触发入场动画（仅首次渲染）。

---

## 5. 可访问性与小程序落地

### 5.1 字号与对比度

- 中文正文 ≥12px（建议 13px），长文 ≥15px；关键信息 ≥13px；只有拉丁编号与刻度标签可 10–11px，且不得承载唯一信息。
- 正文对比度 ≥4.5:1，大号文字与图形 ≥3:1（对照 §1.1 的表格修正 tertiary 与橙色文字）。
- 不得只靠颜色传达（选中=位移+内凹+橙点+`aria-checked`；错误=边框+文案+图标；占用=凹槽+灰字+`aria-disabled`）。

### 5.2 触控热区 ≥44px

现状大量控件不足：`promo-nav-btn 26`、`sheet-close 28`、`btn-key.sm 30`、`sh-icon-btn 28`、`sh-btn 30`、`sh-input 34`、`sh-pill 25`、`wheel-step-btn 18×16`、`promo-dot 4×8`、`interlock-key ≈30`、`seat-cell ≈40`。

规范：视觉保持现尺寸，**用 `::after` 透明扩展或外层 padding 补足到 44×44**；相邻热区之间最小间距 8px（否则合并热区）；`promo-dot` 必须放在 44×44 的按钮内；票根/座位格最小 48×48。

### 5.3 安全区与微信胶囊

- 顶部：`height = statusBarHeight + 44px + 导航行`；微信胶囊 87×32 位于右上，**导航右侧内容必须预留 `胶囊宽 + 8px`**，通过 `wx.getMenuButtonBoundingClientRect()` 动态计算，不得写死 88px。
- 底部：Tab Bar / Checkout / Tab 栏外层 `padding-bottom: calc(20px + env(safe-area-inset-bottom))`；Sheet 面板 `padding-bottom: calc(26px + env(safe-area-inset-bottom))`。
- 首页/选座等滚动容器 `padding-bottom: 24px + safe-area`，确保最后一张卡不被 Tab 遮挡。
- 页面级 `overflow-x:hidden` 不依赖，靠 `minmax(0,1fr)` 防横向溢出。

### 5.4 表单与焦点

- 所有可点元素用 `button`（或 `view role="button" tabindex="0"`），禁止 `div onclick`。
- 焦点态统一：`outline: 2px solid #B4400A; outline-offset: 2px; border-radius: 6px`，**不允许 `outline:none` 而无替代**（现 `.input-field:focus{border-color}` 需补 outline）。
- 键盘顺序 = 视觉顺序；Sheet 打开需 `focus trap`，关闭恢复焦点。
- 输入框要有 label（可见或 `aria-label`），错误信息 `aria-describedby` 关联。

### 5.5 弹窗与语义

- Sheet：`role="dialog" aria-modal="true" aria-labelledby`，焦点圈定；遮罩点击可关；关闭按钮 `aria-label="关闭"`。
- Toast：`role="status" aria-live="polite"`，不抢焦点。
- 状态类：Switch `role="switch" aria-checked`；互锁组 `role="radiogroup"`；倒计时 `aria-live="off"`；Seat `aria-pressed`。
- 员工模式覆盖层：`aria-label="员工工作台"`，进入时焦点移入「退出员工模式」，退出后回到原入口。
- 所有仅装饰的 SVG `aria-hidden="true"`，可点图标必须有 `aria-label`。

### 5.6 小程序工程映射

- 所有 CSS 变量写进 `app.wxss` 的 `page { --xxx }`；Bento 用 `display:grid`（小程序 Skyline 支持，WebView 需降级为 flex 两列）。
- 阴影统一走 `.e0/.e1/.e2/.e2-pressed/.e3` 五个类，禁止行内拼写 box-shadow。
- 按钮按压用 `hover-class` + `hover-stay-time="95"`，不用 JS 监听 touch。
- rpx 换算：`px × 2`；但 1px 描边与 `0 Npx 0` 投影壁保留 px（用 `1px` 小写不缩放），避免粗线。

---

## 6. UI 改造清单（P0 / P1 / P2）

> 只含视觉 / 交互 / 无障碍；不涉及业务规则。

### P0（不修即影响可用性与合规）

1. **对比度修复**：`--ink-tertiary` `#8C8A84` → `#6A6862`；橙色文字统一改 `#B4400A`；主按钮确定 A（橙面+黑字）或 B（`#C9480C`+白字）方案；语义成功文字改 `#15803D`；员工 muted `#71717A` → `#5B5B63`。
2. **触控热区统一 44×44**：`promo-nav-btn`、`promo-dot`、`sheet-close`、`btn-key.sm`、`wheel-step-btn`、`interlock-key`、`seat-cell`、`sh-btn/sh-icon-btn/sh-input/sh-pill`、所有 `policy-list-row` 与 Tab 项。
3. **字号下限**：全站正文 ≥12px（建议 13px），条款正文 12.5 → 15px，说明类 11 → 12px，`code-tag` 9.5 → 11px，`promo-badge` 9 → 11px。
4. **输入框高度 34/38 → 44px** + 焦点可达（outline 2px `#B4400A`）+ 禁用态不用纯 opacity。
5. **Sheet 补齐语义与手势**：`role="dialog" aria-modal` + 焦点圈定 + 下滑关闭 + 禁止 Sheet 嵌套；关闭键 28 → 44 热区。
6. **安全区/胶囊**：`env(safe-area-inset-bottom)` 接入 Tab、Sheet、Checkout；顶部导航右侧按胶囊实测宽度动态避让。
7. **底部结算栏遮挡**：滚动容器补 `padding-bottom: 88px + safe-area`。
8. **选中/状态不只靠颜色**：座位、互锁键、Switch、Tab 加位移 + 文本 + `aria-*`。
9. **去掉 `div onclick`**：全部改 `button`（含首页卡片、控制中心四格、卡包入口）。
10. **首页首屏可达性**：L1 双卡必须首屏完整可见（轮播占位不得把 L1 顶出首屏）。

### P1（体验与规范统一，建议本轮改）

11. **首页轮播下移且单卡化**：轮播移到 L1 之后，高度 172 → 112px，只显 1 张 + 横向/底部 4 点指示（每点 44 热区）；自动切换 5s、手操后暂停 30s；无内容时整块折叠。
12. **每屏唯一橙主按钮**：首页兑换卡 / 控制中心门禁 / 选座确认 / 结账栏各保留 1 个实心橙，其余内嵌橙钮降级为 `btn-key`。
13. **阴影 token 收敛**：抽出 E0–E3 与 E2-pressed 五类，删除行内 box-shadow；统一投影色为暖黑。
14. **间距 token 化**：清理 5.5/6.5/7.5/13/11/9/2.5/3 等非网格值到 `{2,4,6,8,10,12,14,16,20,24}`。
15. **字号 token 化**：建立 §1.3 的 12 级阶梯并替换全部硬编码 font-size；引入 `tabular-nums` 到所有数字/价格/倒计时。
16. **卡片 min-height 矩阵**：L1 168 / L2 104 / L3 56 / 实体卡 168 / pass 152，统一结构「编号 → 内容 → 操作」三段式。
17. **刻度尺无障碍**：加 `role="progressbar"` + `aria-valuenow`；宽度过渡统一 320ms。
18. **动效 token 化**：时长 95/160/185/240/280/320/380ms 收敛为 5 档；缓动仅保留 `ease-hardware` 与 `spring` 两个；`reduced-motion` 下同时关闭轮播自动播放与 LED 呼吸。
19. **木马/列表行统一为 `policy-list-row`**：我的页三处入口行高统一 52px，图标容器 28px。
20. **员工模式隔离**：确认无顾客端阴影/橙色泄漏；暗色主题覆盖 Sheet/Toast；头部加常驻「员工」标识；员工按钮高度 28/30 → 36（热区 44）。
21. **Toast 位置/时长统一**：顶部 96px，展示 2s，`role=status`，与员工端底部 Toast 区分。
22. **条款页排版**：章节编号橙改 `--orange-ink`；正文 15/26；callout 14px。

### P2（打磨，可排期）

23. **字体落地**：`wx.loadFontFace` 加载 DIN 子集，失败回退系统黑体；显示字体加载完成前不得出现布局跳动（预留行高）。
24. **LED/脉冲动效可关闭**：设置项或系统 reduce-motion 可关；呼吸改为仅"进行中"使用。
25. **Sheet 内容切换过渡**：二级内容 240ms 交叉淡化，替代嵌套 Sheet。
26. **轮播轴点样式**：4×8 → 统一 8×8 圆点（视觉安全），选中拉长 18px。
27. **图标统一**：全部改为 16px 网格、1.5px 描边、方头端点（当前混用 12/13/14/16 与圆头）。
28. **焦点可见性巡检**：所有 hover/sticky 状态补齐对应的 focus-visible 样式，尤其是座位格与互锁键。
29. **空状态/加载态**：卡包空、工单空、轮播空分别给出 8px/13px 的"空状态卡片"样式规范（同 E1，居中图标 + 13px 说明 + 可选操作键）。
30. **设计说明面板（右侧 notes-panel）**：同步更新为与本文一致的 token 表，作为验收对照；生产构建剔除。
