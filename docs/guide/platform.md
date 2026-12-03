# 平台支持

## 首版平台范围

| 平台 | 状态 | 说明 |
| --- | --- | --- |
| **H5** | ✅ 完整 | 所有组件全功能 |
| **微信小程序** | ✅ 完整（部分降级） | 弹层类组件的桌面级能力降级，见下表 |
| 支付宝小程序 | 🧪 实验性 | 与微信 WXSS / selectorQuery / root-portal 能力基本同构，已加列；已知差异见下「支付宝 / 抖音的具体限制」 |
| 抖音小程序 | 🧪 实验性 | 已加列；不支持 root-portal（弹层走页内 fixed），其余同微信 |
| 鸿蒙端（APP-HARMONY） | 🧪 实验性 | M5.1 加列；编译到 HarmonyOS NEXT，ArkWeb 渲染（CSS 兼容最宽松）；root-portal 概念不适用（页内 fixed），hap 打包与真机回归待使用者 |
| 飞书小程序 | 🧪 实验性 | M5.2 加列；TTSS 与抖音同族（无 root-portal，弹层页内 fixed），其余同微信 |
| QQ 小程序 | 🧪 实验性 | M5.2 加列；QSS 兼容 WXSS；无 root-portal（页内 fixed）、`pageScrollTo` 无 selector（锚点走 scroll-into-view / 事件契约）；平台基础库自 2022 年底停更 |
| 百度小程序 | 🧪 实验性 | M5.3 加列；官方文档站无法取证，一律按 WXSS 最严口径保守覆盖；无 root-portal（弹层页内 fixed），其余同微信 |
| 京东小程序 | 🧪 实验性 | M5.3 加列；同保守口径（页内 fixed + 最严 WXSS），真机回归待使用者 |
| 快手小程序 | 🧪 实验性 | M5.3 加列；与抖音同属字节系，按抖音同族保守（无 root-portal，弹层页内 fixed） |
| 小红书小程序 | 🧪 实验性 | M-w14 加列（2026-11-14，@dcloudio/uni-mp-xhs 已随 alpha 全家桶钉同构建号）；能力按快手同列保守口径（下方能力矩阵「快手小程序」列亦适用于小红书），无 root-portal（弹层页内 fixed）；真机回归待使用者 |
| 360 小程序 | 🚫 不做 | 360 无 vue3 编译包（npm 只停在 2.0.2-alpha），无法纳入全家桶同构建号口径（见计划 D-15）。**2026-11-14 复核：本端为本轮「扩平台」登记的最终不可得端**（上游无 vue3 编译链，非本仓可解） |
| App（nvue） | 🚫 不做 | nvue 渲染体系与 webview 不同，不在路线内 |

## 各组件能力矩阵

「降级」指**平台不支持的能力被编译期守卫直接移除**（小程序包里没有死代码），不是运行时失败。

| 组件 | H5 | 微信小程序 | 支付宝小程序 | 抖音小程序 |鸿蒙端|飞书小程序|QQ 小程序|百度小程序|京东小程序|快手小程序| 降级策略 / 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| config-provider | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | provide/inject + 内联 CSS 变量全平台可用 |
| button / tag | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | — |
| icon | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | iconfont 方案（§五）；与 web 端 SVG 渲染的差异文档标注 |
| input | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 内置 input 组件；v-model 语义一致 |
| checkbox / radio / switch | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | **view 自绘**（不用原生 switch/checkbox/radio，统一 lh 视觉语言；样式隔离靠 addGlobalClass + shared） |
| form | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 校验逻辑在 core 纯函数，零平台依赖 |
| select | 完整 | 降级 | 降级 | 降级（无 root-portal，页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | root-portal + adapter/popper（§四）；键盘导航仅 H5，MP 靠点击 + scroll-view listbox |
| dialog | 完整 | 降级 | 降级 | 降级（无 root-portal，页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | root-portal；focus-trap / lockScroll 仅 H5（遮罩拦截兜底） |
| tooltip | 完整 | 降级 | 降级 | 降级（无 root-portal，页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | adapter/popper 两帧度量（§四）；MP 端点击/触摸触发（无 hover） |
| message / loading | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 挂载点模式（§六） |
| affix | 完整 | ✅ 双端可用（scroll-view 变体） | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | H5 走 document 滚动根监听；MP 经 scrollTop prop 注入 + createSelectorQuery 量占位，整体置于 scroll-view 内使用 |
| backtop | 完整 | ✅ 双端可用（scroll-view 变体） | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同 affix 的滚动注入方案；回顶命令 MP 走 update:scrollTop 事件契约 / uni.pageScrollTo |
| anchor | 完整 | ✅ 双端可用（scroll-view 变体） | 同微信 | 同微信 | 同微信 | 同微信 | 同微信（pageScrollTo 无 selector，走 scroll-into-view / 事件契约） | 同微信（pageScrollTo 支持未取证，走 scroll-into-view / 事件契约） | 同微信（pageScrollTo 支持未取证，走 scroll-into-view / 事件契约） | 同微信（pageScrollTo 支持未取证，走 scroll-into-view / 事件契约） | MP 定位走 update:scrollIntoView 事件契约（绑 scroll-view 的 scroll-into-view）/ uni.pageScrollTo(selector) |
| virtual-list | 完整 | ✅ 双端可用（scroll-view 变体） | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 同微信 | 容器 MP 端自渲染 scroll-view；动态高度项是声明式 itemSize 函数（不依赖 ResizeObserver），视口度量用 createSelectorQuery |
| table | 完整 | ✅ 双端可用（固定列 / 列宽拖拽仅 H5） | 同微信 | 同微信 | 同微信（固定列 / 列宽拖拽仅 H5） | 同微信（固定列 / 列宽拖拽仅 H5） | 同微信（固定列 / 列宽拖拽仅 H5） | 同微信（固定列 / 列宽拖拽仅 H5） | 同微信（固定列 / 列宽拖拽仅 H5） | 同微信（固定列 / 列宽拖拽仅 H5） | 横向滚动 MP 端外层 scroll-view 整表滚动（单轴天然同步表头表体）；固定列 sticky 与列宽拖拽 mousedown 登记 H5-only，斑马纹 MP 端按行索引补 --alt 类 |
| result / text / link | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | 完整 | core 零平台依赖；text 复制走 adapter/clipboard.ts（MP 用 uni.setClipboardData + copyText prop），link 的 a 标签降级为 view + click（导航交业务层），动态标签不落图（MP 不支持 component :is） |
| input-tag | 完整 | 降级 | 降级 | 降级 | 降级 | 降级 | 降级 | 降级 | 降级 | 降级 | MP 无 keydown：触发键仅 enter（@confirm 完成键）、Backspace 删尾与 space/comma 触发守 H5-only；× 按钮点删为 MP 主路径；聚焦走 :focus prop |
| autocomplete / mentions | 完整 | 降级 | 降级 | 降级（无 root-portal，页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 套 select 的 root-portal + 两帧度量范式；hover 高亮 / 键盘导航 / Esc 守 H5-only；mentions 光标上下文 MP 端用 input 事件 detail 近似（脆弱路径降级到末尾插入） |
| color-picker | 完整 | 降级 | 降级 | 降级（无 root-portal，页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | 降级（页内 fixed） | svpanel / hue / alpha 三拖拽轴照 lh-slider 的元素级 touchstart/move/end 范式（H5 另走 document 鼠标监听）；面板定位走 adapter/popper；hex/rgb 输入 + 预设色板双端可用 |
| image-viewer | 完整 | 不交付 | 不交付 | 不交付 | 不交付 | 不交付 | 不交付 | 不交付 | 不交付 | 不交付 | 依赖 teleport + document，MP 完全不可用（plus 的图片预览子件）；uniapp 侧预览走 `uni.previewImage` 原生能力，此决策见 §二十 D-12 |
| menu / tree 键盘导航 | 完整 | 不适用 | 不适用 | 不适用 | 不适用 | 不适用 | 不适用 | 不适用 | 不适用 | 不适用 | 触屏环境无键盘焦点语义，aria / 键盘仅 H5 |

## 微信小程序的具体限制与替代

| 限制 | 替代方案 |
| --- | --- |
| 不支持 `<svg>` 标签 | 图标编译期转 iconfont 字体（base64 内嵌），`<text class="lh-iconfont">` 渲染 |
| 不支持 `::placeholder` | input 的 `placeholder-style` / `placeholder-class` prop |
| 不支持 `*` 通配 / 属性选择器 / `:not()` / `:nth-*` | 构建期净化：`*` 通配映射成 flex + gap，其余替换为等价类名 |
| 无 `document` / `document.body` | 弹层走 `root-portal`；命令式服务走挂载点模式 |
| 无键盘焦点语义 | focus-trap / 键盘导航由 `LH_IS_H5` 守卫不调用；aria 属性仍输出供读屏 |
| `transitionend` 不可靠 | 进出动画用 CSS transition + setTimeout 对齐时长 |
| `onLoad` 阶段组件未创建完 | 所有 ref / 度量调用须在 `onReady` 之后 |

## 微信基础库版本

- **root-portal 需要基础库 ≥ 2.25.2**（select / dialog / tooltip 的弹层挂载依赖它）。
- 低版本自动降级为**页内 fixed 定位**兜底（`getLhLibVersion()` 判断），弹层仍在，只是层级
  受页面流约束。

## 支付宝 / 抖音的具体限制（实验性加列）

支付宝与抖音的能力与微信基本同构（WXSS / ACSS 选择器限制一致，复用同一份净化管线与
verify-wxss 门禁），差异集中在：

| 限制 | 影响 / 替代 |
| --- | --- |
| 支付宝 `selectorQuery.in(component)` 无效 | 组件内度量按 scope 限定在该端不生效——**同页放多个同类组件时，度量可能串到第一个匹配节点**。规避：同页多实例时给度量节点套不同父级，或回归确认单实例场景 |
| 抖音不支持 root-portal | 弹层一律走页内 fixed 兜底（select / dialog / tooltip / autocomplete / mentions / color-picker 同），层级受页面流约束 |
| `uni.pageScrollTo({ selector })` 支持度不一 | anchor 的 scroll-view 内定位请用 `update:scrollIntoView` 事件契约绑到 scroll-view，不要依赖 pageScrollTo(selector) |
| 剪贴板提示 | `uni.setClipboardData` 各端均会弹系统提示，text 的复制反馈文案仍会切换（复制能力本身可用） |

## 鸿蒙端的具体限制（实验性加列，M5.1）

鸿蒙端（APP-HARMONY）是 uni-app 编译到 HarmonyOS NEXT 的 app 通道：渲染层是
ArkWeb（WebView），不是小程序 WXSS 体系，也不是 ArkTS 原生 CSS——CSS 兼容在所有端
里最宽松（`page` / fixed / 完整 web CSS 可用）。

| 项 | 说明 |
| --- | --- |
| root-portal | 概念不适用（web 渲染）；弹层组件一律走**页内 fixed**（ArkWeb 下 fixed 完整可用） |
| 键盘 / hover / focus-trap / document 级拖拽 | 守卫沿 MP 口径关闭（LH_IS_H5 为 false）；ArkWeb 下实际多半可用，真机回归后逐项评估放开 |
| 打包与真机 | 需 HBuilderX 4.27+（仅 Vue3）+ DevEco Studio 5.x + 鸿蒙 API 12+；本仓 manifest 只配 `bundleName`，签名 / hap 打包由使用者完成 |
| 验证口径 | 实验性：`pnpm build:app-harmony` 编译冒烟可过；真机回归见 [回归清单](/guide/mp-regression) |

## 飞书 / QQ 的具体限制（实验性加列，M5.2）

| 项 | 飞书 | QQ |
| --- | --- | --- |
| 样式体系 | TTSS（.ttml / .ttss，与抖音同族） | QSS（官方称「兼容 WXSS」，扩展 rpx 与样式导入） |
| root-portal | 不支持（字节系同抖音），弹层页内 fixed | 不支持（官方组件清单无），弹层页内 fixed |
| `selectorQuery.in()` | uni-app 兼容表无警告 | **官方 wiki 确认支持**（「初始时仅选取页面范围节点」） |
| `pageScrollTo` | 未列入官方 selector 支持端 | **官方参数表仅 `scrollTop`（必填）+ `duration`（默认 300），无 selector**——锚点 / 回顶走 scroll-view 的 `scroll-into-view` 或本仓事件契约（`update:scrollIntoView`） |
| 平台活跃度 | 正常 | 基础库更新停在 2022 年底（v1.60.0），受众有限 |

两端的守护策略与抖音同口径（`LH_IS_H5` 为 false，键盘 / hover 守卫关闭），
回归清单见 [回归清单](/guide/mp-regression)。

## 百度 / 京东 / 快手的具体限制（实验性加列，M5.3）

三端官方文档站（smartprogram.baidu.com / mp.jd.com / mp.kuaishou.com）均为
JS 渲染站，**未能官方取证**——能力登记一律保守，差异以编译冒烟 + 真机回归兜底：

| 项 | 百度 | 京东 | 快手 |
| --- | --- | --- | --- |
| 样式体系 | bcss（未取证，按 WXSS 最严口径保守） | 未取证，按 WXSS 最严口径保守 | 字节系同族，按抖音口径保守 |
| root-portal | 保守按不支持——弹层页内 fixed | 同左 | 同左 |
| `pageScrollTo` | 是否支持 selector 未取证——锚点定位走事件契约 | 同左 | 同左 |
| 平台活跃度 | 主流端 | 受众有限 | 受众有限 |

守护策略同抖音口径（`LH_IS_H5` 为 false，键盘 / hover 守卫关闭）；
回归清单见 [回归清单](/guide/mp-regression)。

## root-portal 与钉钉等端

`lh-root-portal` 内部用条件编译三分：H5 走 `<teleport to="body">`，微信 / 支付宝按基础库版本走
`<root-portal>`（不达标时降级），抖音 / 飞书 / QQ / 百度 / 京东 / 快手 / 钉钉 / 鸿蒙等
不支持或不适用 root-portal 的端走页内 fixed（鸿蒙 ArkWeb 下 fixed 天然完整）。
走页内 fixed（鸿蒙 ArkWeb 下 fixed 天然完整）。
**这是内部组件，使用者不需要关心**，
列在这里是为了说明弹层行为的平台差异来源。
