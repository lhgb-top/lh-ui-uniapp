---
'@lh-ui/uniapp': minor
---

批次 4 新组件族五件铺到本仓：Navbar / Tabbar / ActionSheet / NoticeBar / Barcode，全部四件套（SFC + logic + types + 构建产物 style.css）并完成注册表 / demo 页 / 单测登记。

- **LhNavbar 顶部导航栏**：标题 + 左右按钮（文字 / 图标 / 图文共存），`bordered`（默认 true）/ `fixed` / `placeholder`（默认随 fixed，占位防塌陷）；左右点击抛 `left-click` / `right-click`（不集成路由）；`left` / `right` / `title` 具名插槽覆盖 props 默认内容；纯图标按钮无障碍名称走语言包 `ariaLabels.back`。逻辑全部包 share core 的 `resolveNavbarProps` / `hasNavbarLeft` / `hasNavbarRight` / `getNavbarClassNames` / `getNavbarAria`。
- **LhTabbar 底部标签栏**：受控 `modelValue`（越界钳制走 core `clampTabbarIndex`）、items（text / icon / activeIcon / dot / badge / disabled）、`fixed` / `placeholder` / `safeAreaInsetBottom`（默认 true）；切换抛 `select(index, item)` + `update:modelValue`；角标格式化（>99 显示 99+、dot / badge=true 画圆点）走 core `formatTabbarBadge`，占位换算走 core `tabbarPlaceholderHeight`，不集成路由。
- **LhActionSheet 动作面板**：受控 `modelValue`，items（name / subname / disabled / color / group）按相邻 group 分组（core `groupActionSheetItems`），`title` / `cancelText`（空串隐藏，未传取语言包） / `closeOnClickMask` / `safeAreaInsetBottom`；事件 `select(item, index)` / `cancel` / `update:modelValue`；遮罩与弹层栈复用本仓 overlay 体系（lh-root-portal + useLhOverlayStack + useLhZIndex，同 dialog），进出动画用 setTimeout 对齐 SCSS transition 时长（MP 端 transitionend 不可靠）。
- **LhNoticeBar 公告栏**：跑马灯播报，`text`（`\n` 分隔多行逐条轮播）/ `mode`（roll / none）/ `speed` / `delay` / `closeable` / `leftIcon`（默认 bell，空串隐藏）；事件 `close` / `replay`（点击文案重新播报）；滚动几何全部走 core 纯函数（`splitNoticeLines` / `shouldRollNotice` / `noticeRollDurationMs`），驱动方式分端：H5 用 rAF 帧步进，MP 端用数据驱动位移（等价 setData 口径，计时器 16ms 对齐帧时长）。
- **LhBarcode 条形码**：canvas 2d 形态（与 lh-qrcode 同一消费模式：H5 经 `getLhCanvas2d`、MP 走 SelectorQuery `.node()` + dpr + `ctx.scale`），编码走 share core 自研 `encodeBarcode`（CODE128 A/B/C 子集自动择优 + mod 103 校验位；EAN13 12 位补校验位 / 13 位校验），绘制走 `drawBarcodeToCanvas`（背景全幅 + 条模块逐段），cell = 画布逻辑宽 / 模块总数；props `value` / `type` / `height` / `margin` / `color` / `bgColor` / `showText`；编码异常（EAN13 校验位不匹配等）try/catch 降级空态（零宽画布，视图层不抛错）。

样式全部来自 share styles 的净化产物（`pnpm build:styles` 生成五个 style.css，过 `pnpm verify:wxss` 白名单门禁）。含五个 demo 页（pages/navbar / tabbar / action-sheet / notice-bar / barcode）+ 注册表守卫同步 + 组件单测各 10-12 例。
