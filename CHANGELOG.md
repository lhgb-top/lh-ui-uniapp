# @lh-ui/uniapp

## 0.1.0

### Minor Changes

- 513b8cb: 批次 4 新组件族五件铺到本仓：Navbar / Tabbar / ActionSheet / NoticeBar / Barcode，全部四件套（SFC + logic + types + 构建产物 style.css）并完成注册表 / demo 页 / 单测登记。

  - **LhNavbar 顶部导航栏**：标题 + 左右按钮（文字 / 图标 / 图文共存），`bordered`（默认 true）/ `fixed` / `placeholder`（默认随 fixed，占位防塌陷）；左右点击抛 `left-click` / `right-click`（不集成路由）；`left` / `right` / `title` 具名插槽覆盖 props 默认内容；纯图标按钮无障碍名称走语言包 `ariaLabels.back`。逻辑全部包 share core 的 `resolveNavbarProps` / `hasNavbarLeft` / `hasNavbarRight` / `getNavbarClassNames` / `getNavbarAria`。
  - **LhTabbar 底部标签栏**：受控 `modelValue`（越界钳制走 core `clampTabbarIndex`）、items（text / icon / activeIcon / dot / badge / disabled）、`fixed` / `placeholder` / `safeAreaInsetBottom`（默认 true）；切换抛 `select(index, item)` + `update:modelValue`；角标格式化（>99 显示 99+、dot / badge=true 画圆点）走 core `formatTabbarBadge`，占位换算走 core `tabbarPlaceholderHeight`，不集成路由。
  - **LhActionSheet 动作面板**：受控 `modelValue`，items（name / subname / disabled / color / group）按相邻 group 分组（core `groupActionSheetItems`），`title` / `cancelText`（空串隐藏，未传取语言包） / `closeOnClickMask` / `safeAreaInsetBottom`；事件 `select(item, index)` / `cancel` / `update:modelValue`；遮罩与弹层栈复用本仓 overlay 体系（lh-root-portal + useLhOverlayStack + useLhZIndex，同 dialog），进出动画用 setTimeout 对齐 SCSS transition 时长（MP 端 transitionend 不可靠）。
  - **LhNoticeBar 公告栏**：跑马灯播报，`text`（`\n` 分隔多行逐条轮播）/ `mode`（roll / none）/ `speed` / `delay` / `closeable` / `leftIcon`（默认 bell，空串隐藏）；事件 `close` / `replay`（点击文案重新播报）；滚动几何全部走 core 纯函数（`splitNoticeLines` / `shouldRollNotice` / `noticeRollDurationMs`），驱动方式分端：H5 用 rAF 帧步进，MP 端用数据驱动位移（等价 setData 口径，计时器 16ms 对齐帧时长）。
  - **LhBarcode 条形码**：canvas 2d 形态（与 lh-qrcode 同一消费模式：H5 经 `getLhCanvas2d`、MP 走 SelectorQuery `.node()` + dpr + `ctx.scale`），编码走 share core 自研 `encodeBarcode`（CODE128 A/B/C 子集自动择优 + mod 103 校验位；EAN13 12 位补校验位 / 13 位校验），绘制走 `drawBarcodeToCanvas`（背景全幅 + 条模块逐段），cell = 画布逻辑宽 / 模块总数；props `value` / `type` / `height` / `margin` / `color` / `bgColor` / `showText`；编码异常（EAN13 校验位不匹配等）try/catch 降级空态（零宽画布，视图层不抛错）。

  样式全部来自 share styles 的净化产物（`pnpm build:styles` 生成五个 style.css，过 `pnpm verify:wxss` 白名单门禁）。含五个 demo 页（pages/navbar / tabbar / action-sheet / notice-bar / barcode）+ 注册表守卫同步 + 组件单测各 10-12 例。

- 513b8cb: 新增 Carousel 轮播组件（新组件族批次 1 收尾）：原生 `swiper` 封装（不手写手势），
  autoplay / interval / circular 映射 + @change 回写统一收口，自绘 dots（bottom /
  overlay 两位置）；页序数学消费 `@lh-ui/share/core/carousel`。平台差异登记：
  页内容一律 items 数据驱动 + item 作用域插槽（MP 运行时拿不到插槽子节点清单），
  showArrow 为 web 桌面端形态本端不渲染；share 的 carousel 样式补 `__swiper`
  载体块与 overlay 指示器的 left/right 回退（WXSS 无 inset-inline）。
  附演示页（pages/carousel）、docs 页 + 八语言镜像 + 侧边栏九语言条目、组件 spec。
- 513b8cb: # 新增 Chart 统计图组件（uniapp 补齐 plus 全量最后缺口）

  五型统计图（bar / line / area / pie / donut），几何 / 刻度 / 命中检测 / 格式化全部
  消费 `@lh-ui/share/core/chart`，样式来自 share `styles/chart` 净化产物：

  - **画布方案**：小程序模板不支持 SVG，本端用 `<canvas type="2d">` + Path2D 消费
    与 web 端 SVG 同源的几何 path 字符串；绘制层 `render.ts` 只用标准 Canvas 2D API，
    与 wxapp 仓 render.ts 同构（同管线同语义）
  - **平台适配**：新增 `src/adapter/canvas.ts`——canvas 节点获取（H5 走 DOM 查询同步
    getContext / MP 走 SelectorQuery node 查询）、dpr（H5 devicePixelRatio / MP
    uni.getWindowInfo）、主题探针（H5 getComputedStyle / MP computedStyle 按序对位
    LH_CHART_PROBE_TOKENS）；组件层零 uni API
  - **主题不硬编码**：几何体 var(--lh-chart-*) token 经隐藏探针视图解析为具体颜色，
    明暗主题自动跟随；解析失败回退与令牌同源的 LH_CHART_FALLBACK_COLORS
  - **交互**：图例点击切换系列 / 扇区显隐（pie 图例=扇区语义）；触摸 tooltip（view
    浮层 + canvas 命中检测）；抬手提交 select 事件；入场动画 rAF 驱动（canvas 节点
    rAF / window rAF / setTimeout 三级兜底）
  - **端内降级**：柱体圆角令牌 v1 不参与 canvas 绘制；空数据空态占位（emptyText /
    语言包兜底）
  - 附演示页（pages/chart）、docs 页 + 八语言镜像 + 侧边栏九语言条目、组件 spec

- 513b8cb: 新增 `LhCircleProgress` 组件：环形进度，canvas 2d 形态（H5/小程序双端一致）——`<canvas type="2d">` 画布宽高 = size，挂载后取 canvas 2d 上下文并调 share core 的 `drawCircleTrack`（轨道圆）+ `drawCircleArc`（进度弧），文字用绝对定位 view 覆盖在画布上（`lh-circle-progress__text`）。支持 modelValue（0-100 受控钳制）、size、strokeWidth、color（单色或 ≥2 项渐变色组）、trackColor、clockwise、startAngle（0 = 12 点钟，顺时针为正）、showText、format、linecap、label 无障碍标签、customClass/sx；默认文案 `formatCircleText`，default slot 覆盖；无事件、纯受控。几何与颜色归一消费 `@lh-ui/share/core/circle-progress` 纯函数，canvas 取上下文复用本仓 `@/adapter/canvas`（与 lh-chart 同一模式）。含 demo 页（pages/circle-progress）+ docs 九语言页面 + 注册表守卫 + 13 例组件测试。
- 513b8cb: 新增 Countdown 倒计时组件（新组件族批次 3 打样）：墙钟差值驱动（后台切换不漂移），
  受控直显（v-model，不自驱动）与非受控自走（time + autoStart）双模式；格式化令牌
  `DD/HH/mm/ss/S`；纯逻辑在 `@lh-ui/share/core/countdown`，样式来自 share
  `styles/countdown` 净化产物（tabular-nums 等宽数字）；模板逐段渲染遵守 Vue2/uniapp
  的红线（template v-for 不挂 key）。附演示页（pages/countdown）、docs 页 + 八语言
  镜像 + 侧边栏九语言条目、组件 spec；mp-weixin 冒烟复测通过（pages 数 67）。
- 513b8cb: 新增 `LhEllipsis` 组件：多行 CSS line-clamp（`--lh-ellipsis-rows` 变量）+ middle 位置 JS 截断（`truncateMiddle`），支持 expandable 展开/收起（受控 `v-model:expanded` / 非受控）、自定义 actionText、aria 无障碍标签。截断与状态逻辑消费 `@lh-ui/share/core/ellipsis` 纯函数，无平台特化。含 demo 页（pages/ellipsis）+ docs 九语言页面 + 注册表守卫 + 9 例组件测试。
- 513b8cb: 新增 FloatingPanel 悬浮面板组件（新组件族批次 3）：fixed 底部面板，头部拖拽
  跟手、松手吸附最近锚点。锚点几何（normalizeAnchors 百分比换算 /
  resolveSnapIndex 吸附 / computeDragHeight 跟手钳制 / anchorHeightAt 档位高度）
  与无障碍标签（getFloatingPanelAria）全部消费 `@lh-ui/share/core/floating-panel`
  纯函数；视口高度经 `@/adapter/platform` 的 getLhWindowInfo 取（H5 innerHeight /
  MP windowHeight），组件层零 uni API。支持 anchors（默认 [60, '40%']）、
  modelValue 受控档位、contentDraggable（默认 true）、safeAreaInsetBottom（默认
  true）、disabled + customClass / sx；事件 update:modelValue / change(index) /
  heightChange(height)；header 插槽（默认 `__handle` 把手）+ 默认插槽；
  拖拽中叠加 `--dragging` 修饰关闭 CSS 过渡实现跟手。
  附演示页（pages/floating-panel）、docs 页 + 八语言镜像 + 侧边栏九语言条目、
  注册表守卫、11 例组件测试。
- 513b8cb: 新增 `LhHighlight` 组件：文本关键词高亮，按关键词把内容切成普通文本与命中段（`splitByKeywords`，大小写归一 / 最长匹配 / 非重叠扫描），命中段渲染为 `lh-highlight__mark`。支持字符串或数组关键词、caseSensitive、maxLength 截断（>0 先截断追加 `…` 再切分）、highlightClass/highlightStyle 命中段透传、aria 无障碍标签与无命中 `--plain` 修饰。切分与命中换算消费 `@lh-ui/share/core/highlight` 纯函数，无平台特化、无事件。含 demo 页（pages/highlight）+ docs 九语言页面 + 注册表守卫 + 9 例组件测试。
- 513b8cb: 新增 `LhImagePreview` 组件：图片预览，**小程序端降级为原生 API 薄壳**——三小程序端与 H5 统一走 `uni.previewImage`（缩放与滑动由原生预览页免费提供），组件本身不渲染遮罩，只渲染 default slot 作为触发器包裹；`open(index?)` 归一下标（loop 取模回绕 / 非循环钳制）后拉起原生预览，成功才回写 modelValue 并抛 change，失败裹 try/catch 兜底（warn 且不回写）；`close()` 因**无原生关闭 API**只置 modelValue = -1 并抛 close（登记差异）；空 images 时 open 静默跳过。Props 与 plus 同构（images / modelValue / loop / showIndex / swipeDuration / closeOnPressOverlay / showClose / minZoom / maxZoom / label / customClass / sx），其中 showIndex / swipeDuration / closeOnPressOverlay / showClose / minZoom / maxZoom 为 API 面占位（原生能力消费，登记不生效）。下标换算、可见判定、类名与无障碍标签消费 `@lh-ui/share/core/image-preview` 纯函数；`uni.previewImage` 经本仓 `@/adapter/preview-image` 承接（顺带把 adapter 的 current 类型加宽为链接字符串 | 下标，全端通用）。含 demo 页（pages/image-preview）+ docs 九语言页面 + 注册表守卫 + 15 例组件测试。
- 513b8cb: 新增 `LhIndexBar` 索引栏组件（新组件族批次 1 收尾件，三件套）：

  - **组件**：`lh-index-bar`（侧栏 + 自渲染 scroll-view）+ `lh-index-bar-group`
    （锚点分组，prop `index`）+ `lh-index-bar-item`（普通条目，`disabled`）
  - **能力**：点击 / 触摸侧栏定位分组（`scroll-into-view` 锚点定位）、
    scroll 事件驱动 scroll-spy 激活联动、激活索引高亮
    （`highlight-color` 经 provide/inject 注入子件）、`item` 插槽、触摸提示气泡
  - scroll-spy 换算（`resolveActiveIndex`）与触摸换算（`hitIndexBar`）消费
    `@lh-ui/share/core/index-bar` 纯逻辑；锚点度量 H5 走同步 DOM、MP 走
    createSelectorQuery（经 getLhRect adapter，平台差异已登记）
  - demo 页（pages.json 登记）、docs 页（九语言）同步；单测 10 例
    （CustomEvent 携带 scroll detail + jsdom 桩 getBoundingClientRect）
  - 顺带补登侧边栏数据源漏掉的 search / pull-refresh 两项

- 513b8cb: 新增 List 滚动列表组件（新组件族批次 1 第二件）：状态机（idle → loading →
  finished / error，error 优先展示）与类名 / aria 全部消费 `@lh-ui/share/core/list`；
  触底由组件自渲染的 scroll-view（scroll-y + lower-threshold=offset +
  @scrolltolower）承接，状态门防重入；immediateCheck 挂载后量内容高度
  （adapter getLhRect，度量失败保守跳过）；loading 指示复用 spinner；
  finished 文案走语言包 `list.finished`（share 十语言同步新增）。平台差异登记：
  滚动载体为自渲染 scroll-view（height prop 指定高度），页面级滚动用页面
  onReachBottom 自行驱动；emptyText 空态因内容计数不可得在本端不自动渲染。
  附演示页（pages/list）、docs 页 + 八语言镜像 + 侧边栏九语言条目、组件 spec。
- 513b8cb: # 加列小红书小程序端（M-w14，实验性），全端冒烟升级 11 端

  - **平台加列**：`@dcloudio/uni-mp-xhs` 已随 alpha 全家桶钉同构建号
    （`3.0.0-alpha-5030620261106001`）；dev/build:mp-xhs 脚本、dep-check 登记、
    build-smoke TARGETS + SCAN_EXTENSIONS 增 `.xhsml/.xhss`（小红书模板/样式扩展名）、
    manifest.json `mp-xhs` 节、platform.ts `LH_IS_MP_XHS` 编译期常量
  - **保守口径**：能力按快手同列（WXSS 最严口径 + 弹层页内 fixed），root-portal
    支持度未取证不进白名单；真机回归留使用者（`docs/guide/platform.md` 已登记）
  - **360 小程序终局登记**：本轮「扩平台」复核确认上游无 vue3 编译包（计划 D-15），
    平台矩阵标注为最终不可得端，不再挂待办
  - **全端冒烟实测（2026-11-14）**：10 端全部通过（h5/mp-weixin 稳定 + 8 实验端），
    加列后 11 端；端级断言（入口文件齐 / pages↔产物 / 无残留条件编译指令）全绿

- 513b8cb: 新增 `lh-pull-refresh` 下拉刷新组件（新组件族批次 1）：

  - **形态**：scroll-view refresher 事件映射（`refresher-enabled` /
    `refresher-triggered` / `refresher-threshold`，不手写手势），状态机与
    文案派生全部消费 `@lh-ui/share/core/pull-refresh` 纯逻辑
  - **事件**：update:modelValue（v-model 回写）+ refresh（到顶触发）；
    refresherpulling 驱动 pulling/loosing 状态与头部高度联动，abort/restore 复位
  - **Slots**：default（内容）+ head（自定义头部，作用域参数 { state }）
  - 平台差异登记：alipay 端无 refresher，降级页面级 onPullDownRefresh
    （见 docs）；web 三端为 touch 手势
  - demo 页（pages/pull-refresh）+ 九语言 docs + 单测 10 例；样式经
    build-styles 净化；文案走语言包 pullRefresh.*（十语言包已同步）

- 513b8cb: 新增 `LhQrcode` 组件：二维码，canvas 2d 形态（H5/小程序双端一致）——`<canvas type="2d">` 画布宽高 = size，挂载后取 canvas 2d 上下文（复用 `@/adapter/canvas`，与 lh-chart / lh-circle-progress 同一模式），编码走 share core 自研纯 JS 编码器 `encodeQrcode`（UTF-8 字节模式 + Reed-Solomon 纠错 + 掩码择优 + 版本 1-40 全支持），绘制走 `drawQrcodeToCanvas`（含静默区背景填充），cell = 画布逻辑尺寸 / (modules + 2*margin)。支持 value（空字符串为空态，清空画布）、level（L/M/Q/H，默认 M）、version（0=自动选最小可容纳版本）、margin（默认 4）、color / bgColor（未传取令牌字面量兜底色，canvas 不能消费 `var(--lh-*)`）、size（默认 120）、customClass / sx；超容量文本 try/catch 守卫降级空态（清空画布 + 告警，视图层不抛错）；无事件、无插槽、纯受控。无障碍：根节点 role="img" + aria-label（默认取编码文本，空值回退通用名称）。含 demo 页（pages/qrcode）+ docs 九语言页面 + 注册表守卫 + 10 例组件测试。
- 513b8cb: 新增 `lh-search` 搜索框组件（新组件族批次 1）：

  - **形态**：input 的搜索语义壳（形状 + 搜索键 + 取消），防抖触发 / 类名 /
    清除显隐全部消费 `@lh-ui/share/core/search` 纯逻辑
  - **事件**：update:modelValue（防抖合并回写）/ search（原生 input
    confirm-type="search" 的 @confirm 映射）/ cancel / clear / focus / blur
  - **Props**：modelValue / placeholder / shape（round 默认、square）/
    clearable（默认 true）/ disabled / readonly / maxLength / cancelText /
    ariaLabel / customClass / sx
  - 平台差异登记：搜索键由原生 input 的 confirm-type 承接（web 三端为 Enter）
  - demo 页（pages/search）+ 九语言 docs + 单测 12 例；样式经 build-styles 净化

- 513b8cb: 新增 Signature 签名组件（新组件族批次 3）：canvas 2d 形态的手写笔迹采集
  （H5 / 微信小程序双端一致）。笔迹平滑（二次贝塞尔增量绘制）、撤销快照、
  空态判定与重绘调度全部消费 `@lh-ui/share/core/signature` 纯函数，端内只做
  canvas 取上下文（复用 `@/adapter/canvas`，与 lh-qrcode / lh-chart 同一消费
  模式）与触控归一（H5 与 MP 均为 touch 事件，`touches[0]` 取坐标，
  `toSignaturePoint` 按画布位置换算）。支持 penColor / lineWidth /
  backgroundColor / disabled / guideline / height / eraser + customClass / sx；
  事件 start / signing(point) / end；defineExpose 暴露 toDataURL / clear /
  undo / isEmpty；无笔迹时渲染 `__placeholder` 空态提示，橡皮擦走
  destination-out 合成并按笔记录擦除标记（重绘第二轮擦除）。
  附演示页（pages/signature）、docs 页 + 八语言镜像 + 侧边栏九语言条目、
  注册表守卫、12 例组件测试。
- 513b8cb: 新增 `lh-watermark` 水印组件（新组件族批次 2 首件）：

  - **能力**：文字水印（多行 `\n` 分隔）/ 图片水印（image 优先于 content）、
    `gapX/gapY` 平铺换算（gapY 未传取 gapX）、`rotate` 旋转、`opacity`
    不透明度、`zIndex` 层级、`fullscreen` 全屏覆盖、`disabled` 关闭
  - **平台差异（登记）**：本端统一 **CSS 网格平铺** 形态（H5 与各小程序端
    均不依赖 canvas tile），平铺位置换算走 share core 新增纯函数
    `layoutWatermarkCells`；容器尺寸经 H5 同步 DOM / MP selectorQuery 度量
    （mounted 与 props 变化时重算，上限 60 单元防极端尺寸性能问题）
  - demo 页（pages.json 登记）、docs 页（九语言）同步；单测 10 例

- c523539: # 新增 Alert 警告（P1 扩展组件）

  - 新增 `lh-alert` 组件（easycom 自动引入）：四种语义类型（info / success / warning / danger）、
    title 属性 + title 插槽、默认插槽描述、`show-icon` 语义图标、`closable` 关闭（close 事件）、
    `plain` 朴素样式、`close-label` 自定义无障碍名称。
  - 类名 / 无障碍角色 / 图标名全部由 `@lh-ui/share` core 纯函数（`getAlertClassNames` /
    `getAlertRole` / `getAlertIconName`）产出，仓内只写响应式胶水；关闭按钮无障碍名称走
    share locales 的 `alert.close`（九语言齐备，仓内不持有文案）。
  - 平台差异（已登记进组件文档「平台差异」）：标签换 `view`（WXSS 禁标签选择器）、
    图标与关闭叉号统一用 `lh-icon`（小程序不支持 svg）、关闭按钮用 `view` + `role="button"`；
    纯展示组件、无度量 / 无弹层 / 无 document 依赖，H5 与微信小程序表现一致。
  - 配套：`src/pages/alert` demo 页 + pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/alert.spec.ts` 14 用例、registry 登记、文档 9 语种（zh-CN 真源 + 8 译本）+
    `componentItems` 九语言 labels。

- c523539: # 新增 Breadcrumb 面包屑（P1 首批扩展）

  - 新增 `lh-breadcrumb` + `lh-breadcrumb-item` 父子组件（easycom 自动引入）：separator 分隔符、
    maxItems 折叠（省略号点击展开）、`to` 点击跳转 `uni.navigateTo`。
  - 折叠逻辑由 `@lh-ui/share` core 纯函数（`getCollapsedHiddenIndexes` /
    `getEllipsisBeforeIndex` / `getBreadcrumbItemClassNames`）产出，仓内只写响应式胶水；
    文案走 share locales 的 `breadcrumb.label` / `breadcrumb.more`（九语言齐备，仓内不持有文案）。
  - 子项样式复用容器 style.css（照 lh-skeleton-item 先例，无独立样式产物）。
  - 配套：`src/pages/breadcrumb` demo 页 + pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/breadcrumb.spec.ts` 6 用例、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Calendar 日历组件

  - 新增 `lh-calendar` 组件：月度网格日历，`selection` 三种选择模式
    （single 单选默认 / range 一段时间起止 / multiple 多选），
    `range` 可选日期范围约束（区间外日期禁用，反序区间自动归一）、
    `mode` 展示形态（panel 常驻面板默认 / input 点击触发框展开的折叠面板）、
    `panels` 多面板、`placeholder` / `closeOnSelect`，事件 update:modelValue / change / select，
    header / cell 具名插槽（分别接收 { year, month } 与 { date }）。
  - 日期网格算法完全消费 `@lh-ui/share` core 纯函数
    （generateCalendarDays / normalizeCalendarSpan / toggleCalendarDate /
    isCalendarDateDisabled / clampDateToRange / shiftCalendarMonth 等），零拷贝；
    同日判定直接复用 share 的 isSameDay（plus 的 isSameDate 本地实现不再重写）。
    星期表头 / 月份名 / 面板标题 / 翻月 aria-label 全部走 share locales 的
    `datepicker.*` 键，九语言齐备，无需本仓补键。
  - 【uni-app 差异】日历是 `view` 自绘 7 列网格（`grid-template-columns: repeat(7, 1fr)`），
    不使用任何原生日期控件、不依赖 DOM 度量，移动端天然友好、H5 与微信小程序渲染完全一致。
    plus 的 `<div>` / `<button>` / `<input>` 全部换成 `<view>`；input 模式触发框由 `<view>`
    自绘渲染占位与回显（MP 不支持 `::placeholder`）；禁用单元格由 `--disabled` 类名承载外观
    （view 无 `:disabled` 伪类，SFC 内联按同令牌兜底，同 lh-segmented 先例）；
    键盘网格导航（方向键 / Home / End / PageUp / PageDown + roving tabindex）与
    「点击外部收起」（input 模式文档级 mousedown）仅 H5，由条件编译守卫不调用，MP 包无死代码。
  - 配套：`src/pages/calendar` demo 页（基础 / 一段时间 / 范围约束 / 多选 /
    input 模式 / 多面板与自定义文案）+ pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/calendar.spec.ts`（17 例：渲染与 grid 语义、三种选择模式、
    范围禁用、翻月、多面板、input 模式开合与回显、插槽、aria 契约、键盘导航）、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Cascader 级联选择器

  - 新增 `lh-cascader` 组件：多层级数据级联选择（如省市地区），点击触发器弹出多列面板，
    逐级展开子级，选中叶节点（或 `check-strictly` 下任意层级）完成选择。
  - Props 概括：`modelValue`（`emitPath` 为 `false` 时仅末级值）、`options` 树形选项、
    `size` 尺寸、`disabled` 禁用整个选择器、`clearable` 可清除、`placeholder`
    （未传时取语言包 `cascader.placeholder`）、`readonly` 只读不弹层、
    `showAllLevels` 触发器是否显示完整路径、`checkStrictly` 任意层级可选、
    `emitPath` 返回值是否含完整路径、`multiple` 多选（绑定各选中路径末级值数组，
    `collapseTags` 折叠标签）、`cascading` 悬停级联展开、`separator` 路径分隔符、
    `filterable` 可搜索（无匹配时语言包 `cascader.noMatch`，可用 `no-match` 插槽自定义）、
    `itemConfig` 节点字段别名（`value` / `label` / `children` / `disabled` / `leaf`，
    异步 / 后端结构免手工转换），事件 update:modelValue / change，
    数据结构 `LhCascaderNode`。
  - 级联展开 / 选中 / 过滤等纯逻辑全部消费 `@lh-ui/share` core 纯函数，零拷贝；
    触发器 aria 属性包由 share 的 `getCascaderTriggerAria` 产出，本仓逐键摊开绑定。
  - 【uni-app 差异】面板由 plus 的 `Teleport to="body"` 改为 `lh-root-portal` 承载
    （低版本页内 fixed 兜底），定位走两帧异步度量（先隐藏渲染量尺寸 →
    `computePosition` 定位 → 显示，防闪烁），进出过渡未绑定；
    每列是独立纵向滚动的 `scroll-view`（MP 的 `view` 无可靠溢出滚动）；
    键盘导航（Enter/Space 开合、↑↓ 列内移动、←→ 跨列、Escape 关栈顶）
    与悬停级联展开仅 H5，由条件编译守卫不调用，MP 包无死代码；
    过滤输入框置于弹层内（与 select 同款）；点击外部关闭由页内透明遮罩承载。
  - 配套：文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Collapse 折叠面板（父子组件）

  - 新增 `lh-collapse` + `lh-collapse-item` 父子组件（easycom 自动引入）：
    `v-model` 受控展开面板（单值或数组）、`accordion` 手风琴模式（同时只展开一项、
    允许全收起）、面板 `disabled` 禁用、`title` prop 与 `title` 插槽。
  - 展开 / 收起的纯逻辑（`normalizeActiveKeys` / `toggleCollapseKey` /
    `getCollapseItemClassNames`）全部消费 `@lh-ui/share` core 纯函数，
    仓内只写响应式胶水；样式复用 share 的 collapse scss 净化产物，无手写样式副本。
  - 【平台差异】展开动画为纯 CSS（`grid-template-rows` 0fr/1fr 过渡 + 箭头旋转），
    **不依赖 `transitionend`**（MP 不可靠，本仓统一不用）：类名切换即落位，
    MP 渲染内核即使不支持 grid 过渡，最终展开态也正确，仅缺过渡过程；
    内容区始终渲染（不做 v-if 直切）；`<h3>/<button>` 换成 `<view>/<text>`
    （WXSS 禁标签选择器）；禁用由点击守卫 + `--disabled` 类名 + `aria-disabled`
    表达（MP 无原生 button disabled 语义可用）；头/内容关联 id 用 `generateId`
    （不用 Vue 3.5 的 `useId`，兼容 uni-app 各端内核）；无障碍语义
    （`role="button"` / `aria-expanded` / `aria-controls` / `role="region"` /
    `aria-labelledby`）两端均输出。差异与移植决策已登记在文档「平台差异」。
  - 【移植决策】严格对齐 plus 真源，plus 未提供的嵌套折叠、图标插槽、懒渲染等
    一律不私自新增；本仓胶水仅有一处受控取值修正（登记在文档）：受控时展开态
    改为 computed 订阅 `props.modelValue`，父组件异步更新 v-model 时面板能立即
    跟随（plus 用 setup 期快照的内部 ref，异步回写时面板追不上），
    core 纯函数与 props 契约不变。
  - 子项样式复用父容器 style.css（照 lh-breadcrumb-item 先例，无独立样式产物）。
  - 配套：`src/pages/collapse` demo 页 + pages.json 路由 + 首页列表、
    `tests/components/collapse.spec.ts` 10 用例（直接挂载 LhCollapse，
    emitted 断言落在被测组件本身）、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。
  - **待手动验证**：`pnpm build:styles` 生成 `src/components/lh-collapse/style.css`
    （构建产物，未手写，子项复用同款产物）后，跑
    `pnpm vitest run tests/components/collapse.spec.ts`、`pnpm verify:wxss`、
    `pnpm typecheck`。

- 9f22889: 新增 ColorPicker 颜色选择器组件（对齐 plus 仓同构契约，补齐 M4.9 批次最后缺口）：

  - **组件四件套**：`src/components/lh-color-picker/`（types.ts 既有 + 新增 SFC / logic.ts；style.css 由 build:styles 从 share `styles/color-picker` 生成，跑 `pnpm build:assets` 后入库）
  - **契约**：modelValue（受控 v-model）/ format（hex | rgb，非法回退 hex）/ showAlpha / predefine / size / disabled / clearable / placeholder / ariaLabel / customClass / sx；事件 update:modelValue / change / clear；defineExpose open / close / isOpen
  - **颜色数学零拷贝**：parseColorString / rgbToHsv / hsvToRgb / formatColor / clampColor* 全部消费 `@lh-ui/share/core/color-picker`，内部交互态恒为 HSV，提交态按 format 输出
  - **拖拽**（D-11 范式）：饱和度板 / 色相 / 透明度三轴，touch 事件直接挂元素（MP 沿 touchstart 目标派发 move/end），H5 另走 document 级鼠标监听（条件编译，MP 包无死代码，同 lh-slider）；轨道度量走 adapter getSingleLhRect 按拖拽会话缓存预热
  - **面板**：lh-root-portal 承载 + adapter useLhPopper 两帧度量定位（bottom-start）+ 透明遮罩点击外部关闭（与 select 同构）；键盘（方向键微调 / Enter / Space / Esc）仅 H5 条件编译
  - **面板内输入**：uni `<input>` @confirm / @blur 提交（MP 无 keydown.enter），非法输入回显当前生效值不清空
  - **注册**：src/index.ts 四处登记（import / lhComponents / 命名导出 / 类型导出），registry 反向扫描断言通过
  - **测试**：tests/components/color-picker.spec.ts（14 用例：渲染 / 受控回显 / format 双格式 / 空值 / 非法值 / 面板开关 / disabled / clear / predefine / showAlpha / 输入提交 / expose）
  - **依赖**：share `styles/color-picker` 补 `__clear` 段（见 share 仓 changeset），style.css 需重跑 `pnpm build:styles` 生成

- c523539: # 新增 DatePicker 日期选择器

  - 新增 `lh-date-picker` 组件：点击触发框弹出日历面板，支持三种选择模式
    （`mode`：date 日期默认 / month 月份 / year 年份）、`format` 自定义显示格式
    （定宽 token yyyy / MM / dd / HH / mm / ss）、`size` 尺寸、`disabled` / `readonly`、
    `clearable`、`placeholder`（未传时按 format 生成）、`rangeSeparator` 区间分隔符、
    `cellClassName` 单元格自定义类、`popperClass` 面板类名、`customClass` / `themeVars` /
    `sx`，事件 update:modelValue / change。
  - 日期模式下面板内两步提交（点日期暂存、底部「今天 / 确定」提交），与 plus 同构；
    月份 / 年份模式打开即落在对应网格，点击直接选中并关闭；日期模式点面板标题逐级下钻
    （日期 → 月份 → 年份）。翻月 / 今天 / 确定与网格交互全端可用。
  - 日历网格、月份 / 年份网格、日期格式化、同日判定全部消费 `@lh-ui/share` core 纯函数
    （generateCalendarDays / generateMonths / generateYears / formatDate / isDateDisabled /
    isSameDay / getNextGridCell 等），零拷贝；触发器 aria 属性包由 share 的
    `getDatePickerTriggerAria` 产出，本仓逐键摊开绑定。文案全部走 share locales 的
    `datepicker.*` 键（九语言齐备），无需本仓补键。
  - 【平台差异 / 移植决策】plus 的日历面板本就是**面板式**（非滚轮式选择器），本仓沿用同一交互，
    仅改造浮层载体：`Teleport to="body"` → `lh-root-portal`（低版本页内 fixed 兜底），
    定位由 getBoundingClientRect 改为 useLhPopper 两帧异步度量（先隐藏渲染量尺寸 →
    computePosition 定位 → 显示，防闪烁），进出过渡未绑定；点击外部关闭由文档级 click 监听
    改为页内透明遮罩（等价语义，遮罩点击只关闭不发 change）；plus 的 `<div>` / `<button>` /
    `<input>` 全部换成 `<view>` / `<text>`，触发器回显与占位由 text 节点自绘
    （MP 不支持 `::placeholder`，占位色由 SFC 内联修饰类按同令牌补色）。
  - 【MP 端能力裁剪】键盘导航（触发器 Enter / Space 开合、网格方向键移动含翻月 /
    Home / End / PageUp / PageDown、roving tabindex、Escape 关栈顶）仅 H5：处理函数体由
    条件编译裁剪，函数本身双端存在，MP 包无死代码。
  - 【未实现项对齐 plus】`mode="datetime"` / 区间选择与 plus 一致仅类型预留
    （家族台账 P-08）：区间值 `[Date, Date]` 触发器正常回显，但面板内确认不会用
    单个 Date 覆盖区间值；plus 未提供的特性（disabled-date / shortcuts / value-format 等）
    不私自新增。
  - 【值类型契约】绑定值始终是 `Date` / `[Date, Date]`，不接受也不产出 ISO 日期字符串；
    `format` 只影响显示层（文档「平台差异」与「值类型契约」小节登记）。
  - 配套：`src/pages/date-picker` demo 页（基础 / 月份年份模式 / 格式化 / 尺寸 /
    禁用只读 / 占位清除 / 区间值回显 / 单元格自定义类 / sx 与 popperClass）+
    pages.json 路由 + 首页列表、`tests/components/date-picker.spec.ts`（19 例：渲染与
    grid 语义、占位与回显、两步提交、今天按钮、翻月、视图下钻、月年模式直选、
    禁用 / 只读、清除、遮罩关闭、Escape、键盘导航、roving tabindex、cellClassName、
    区间值保护）、文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels、
    ConfigProvider 可主题组件名单登记 `date-picker`。
  - `src/components/lh-date-picker/style.css` 为构建产物（share `styles/date-picker/`
    净化而来），需跑 `pnpm build:assets`（iconfont + styles）生成，禁止手改。

- c8b9a85: # Divider 竖向支持文案

  此前 `hasContent` 锁死为 `direction === 'horizontal' && !!slots.default`，导致 share 的
  `needsAriaOrientation(direction, hasContent)` 要求的「有文案且竖向」恒不可达，
  `aria-orientation="vertical"` 从未输出。本次放开横向门控：

  - 竖向分割线传入默认插槽时渲染文案，升级为 `role="separator"` 并声明 `aria-orientation="vertical"`
    （横向是 separator 的默认方向，仍不声明）
  - 竖向文案恒居中——`labelPosition` 是横向语义，不产出 `--label-*` 修饰类
  - 竖向文案的纵向布局（线段排在文案上下）由 `@lh-ui/share` 的 scss 承载，经 build-styles
    净化进 `lh-divider/style.css`（复合类 + 伪元素 + 纵向渐变，WXSS 白名单内）
  - 演示页补「垂直带文案」示例：竖向文案高度来自父级行的 `align-self: stretch`，
    需放在固定高度的 flex 行里线段才撑得开
  - 文档页 tip「垂直方向不支持文案」整段改写为新行为

  依赖 `@lh-ui/share` 的 divider scss 与 `getDividerClassNames` 同步改动（本地联动直接生效）。

- c523539: # 新增 Drawer 抽屉（弹层组件）

  - 新增 `lh-drawer` 弹层组件（easycom 自动引入），API 与 plus 仓真源完全一致：
    `v-model`（modelValue）、`direction`（right / left / top / bottom 四方向，默认 `right`）、
    `size`（数字 px / 字符串百分比，左右方向作用于宽度、上下方向作用于高度，默认 `30%`）、
    `title`、`maskClosable`（遮罩点击关闭，默认 true）、`showClose`、`lockScroll`（仅 H5）、
    `closeOnEsc`（仅 H5，默认 true）、`themeVars` / `bgPattern` / `sx`；插槽 default / header /
    footer，`open` / `close` 事件与 defineExpose 暴露的 `isVisible` / `open` / `close` 同 plus。
    未新增 plus 没有的行为 API（`teleportTarget` 按 select / tooltip / dropdown 先例不实现，
    见平台差异）。
  - 纯逻辑全部复用 `@lh-ui/share` core：`getDrawerClass` / `getDrawerPanelStyle` /
    `canDrawerClose` / `getDrawerAria` / `LH_DRAWER_DIRECTION_DEFAULT` 与 `isEscapeKey`、
    `generateId`，文案走 share locales 的 `drawer.title` / `drawer.close`（九语言齐备，
    仓内不持有任何 core / 文案副本）；aria 属性包按本仓约定逐键摊开绑定
    （MP 模板编译器不支持 `v-bind` 对象）。
  - 弹层走已跑通的 lh-root-portal 弹层范式（H5 teleport / 微信基础库 ≥2.25.2 走 root-portal、
    低版本降级页内 fixed），层级由 root-portal 自增 z-index 管理；遮罩点击 / Esc 与 Dialog /
    Tooltip / Dropdown 共用 overlay 顺序栈，只关栈顶。
  - 进出过渡为本仓首个手工复刻 Vue Transition 类名时序的弹层组件：MP 端无 `<Transition>`
    组件且 transitionend 不可靠，起始态类隔帧移除驱动 CSS transition（遮罩淡入淡出 +
    面板按方向滑入滑出，复用 share 的 `lh-drawer-fade-*` 过渡类），用 setTimeout 对齐
    300ms SCSS 时长，双端表现一致（对齐 message / loading 的「CSS transition +
    setTimeout」既有约定）。
  - 平台差异（已登记进组件文档「平台差异」小节）：root-portal 依赖微信基础库 ≥2.25.2、
    低版本降级页内 fixed；focus-trap 不接入（MP 无键盘焦点语义，对齐 dialog 先例整段
    编译期裁剪）；lockScroll / closeOnEsc 仅 H5；底部抽屉自动带
    `env(safe-area-inset-bottom)` 安全区（uni-app 端适配，share 无此端特化）。
  - Esc 关闭照 dropdown 的安全写法：函数体双端存在（MP 构建后为空函数），文档级监听注册
    整段条件编译裁剪——避免 dialog logic 现存的「`#ifdef` 内函数声明被裁掉后返回对象
    引用悬空」隐患。
  - 配套：`src/pages/drawer` demo 页（基础 / 四方向 / 自定义尺寸 / 行为开关）+ pages.json
    路由 + 首页列表、`tests/components/drawer.spec.ts`（开合时序与过渡类 / 四方向与尺寸
    归一化 / 遮罩与关闭按钮 / Esc 与 closeOnEsc / expose / aria / customClass 等 14 用例）、
    registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」小节）+
    `componentItems` 九语言 labels。
  - 组件 `style.css` 为构建产物（`pnpm build:styles` 生成，未手写；share 的 drawer scss 含
    `:hover` / `:focus-visible` / prefers-reduced-motion，均在既有净化规则覆盖范围内）。

- c523539: # 新增 Dropdown 下拉菜单（父子组件）

  - 新增 `lh-dropdown` + `lh-dropdown-item` 父子组件（easycom 自动引入），API 与 plus 仓真源
    完全一致：`trigger`（hover / click / contextmenu）、`placement`（12 方位，默认
    `bottom-start`）、`visible`（v-model:visible 受控，含 vnode props 受控判定）、`disabled`、
    `hide-on-click`、`popper-class`、`max-height`、`theme-vars` / `bg-pattern` / `sx`；
    菜单项走 `#dropdown` 具名插槽 + `lh-dropdown-item`（`command` / `disabled` / `divided`），
    点击后父级以 `command` 事件抛出；`update:visible` / `visible-change` 双事件，
    defineExpose 暴露 `show` / `hide` / `toggle`。未新增 plus 没有的 API（`teleportTarget`
    按 select / tooltip 先例不实现，见平台差异）。
  - 纯逻辑全部复用 `@lh-ui/share` core：`getDropdownClass` / `getDropdownItemClass` /
    `getDropdownMenuStyle` / `getDropdownTriggerAria` / `getDropdownMenuAria` /
    `getDropdownItemAria` / `LH_DROPDOWN_PLACEMENT_DEFAULT` 与键盘常量 `LH_KEYS` /
    `isEscapeKey` / `focusFirst` / `sxToStyle`，仓内不持有任何 core / 文案副本。
  - 弹层走已跑通的 root-portal + adapter/popper 两帧度量范式（measure → 定位 → 显示，
    防闪烁），定位修饰类跟随 `computePosition` 的实际落位（主轴溢出自动翻转、交叉轴夹回）。
  - 平台差异（已登记进组件文档「平台差异」小节）：MP 端无 hover —— `trigger="hover"`
    降级为点击 / 触摸切换，`trigger="contextmenu"` 由长按 longpress 承载（H5 亦走长按，
    不阻止默认右键菜单）；键盘导航（方向键循环 / Home / End / Enter / Space / Esc 归还焦点）
    仅 H5，Esc 走文档级监听 + overlay 顺序栈只关栈顶，MP 包内整段条件编译裁剪；
    点击外部关闭由页内透明遮罩承载；进出过渡未实现（MP 端 Transition 不可靠，
    同 tooltip / select 先例）；触发器滚出视口不自动收起（plus 的 onScrollOut 未移植）。
  - 子项 `lh-dropdown-item` 无独立样式源，复用 `lh-dropdown` 的净化产物
    （照 lh-breadcrumb-item / lh-skeleton-item 先例）；aria 属性包由 share 纯函数产出，
    按本仓约定逐键摊开绑定（MP 模板编译器不支持 `v-bind` 对象）。
  - 配套：`src/pages/dropdown` demo 页（基础 / 触发方式 / 禁用项与分割线 / 位置与最大高度 /
    受控显隐）+ pages.json 路由 + 首页列表、`tests/components/dropdown.spec.ts`
    （显隐时序 / 定位与方位类 / command 与 hideOnClick / 禁用与分割线 / 遮罩关闭 /
    受控 visible / 长按触发 / hover 延迟与菜单保持 / 键盘导航 / Esc 栈顶 / expose
    等 16 用例）、registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本，含
    「平台差异」小节）+ `componentItems` 九语言 labels。
  - 组件 `style.css` 为构建产物（`pnpm build:styles` 生成，未手写；share 的 dropdown
    scss 含 `:hover:not(同族修饰类)` / `:focus-visible` / prefers-reduced-motion，
    均在既有净化规则覆盖范围内）。

- c8b9a85: # 补齐 Form 的 resetFields API，并修正 reset 语义为「恢复初始值 + 清错误」

  ## 问题（回归实测发现）

  两处都只在端到端回归时才暴露：

  1. **缺 `resetFields()` API**：plus 仓 expose 了 `resetFields()`（整体重置），本仓只有 `resetField(prop)`（单个）。demo 的「重置」按钮只能写 `formRef.value?.resetField()`——无参调用在 `prop.split('.')` 处抛 `TypeError`，导致 `onReset` 中断，**重置按钮完全失效**（值不清、错误不清、结果文本不回到「未校验」）。

  2. **reset 语义错位**：本仓的 `resetField` 把值置为 `''` 后**还调了一次 `validateField`**。于是必填字段重置后必然重新触发校验失败、错误文案又挂回来——用户点「重置」想回到干净初始态，却得到一屏报错。plus 仓的语义是恢复到**初始值快照**且**不重新校验**（与 Element Plus 一致）。

  ## 修复

  对齐 plus 仓契约：

  - `useLhForm` 新增 `resetFields()`：遍历字段注册表逐个 `resetField`（用注册表而非 `props.rules`，只重置实际渲染的 form-item）；
  - 字段注册表从 `Map<prop, validate>` 升级为 `Map<prop, { validate, reset }>`——form-item 原本就有 `reset()`（清错误文案），只是没注册给 form；
  - 新增 `initialValues` 快照：form-item 挂载注册时用 share 的 `getFormFieldValue` 拍下初始值，`resetField` 恢复到这里（无快照时保持空串兜底）；
  - `resetField` 去掉末尾的 `validateField` 调用，改为调字段的 `reset()` 清除错误文案；
  - `LhFormContext.registerField` 签名加 `reset` 参数；
  - demo 页改用 `resetFields()`，`formRef` 类型同步更新；
  - 移除 `isEmptyValue` 未使用导入。

  ## 验证
  - `pnpm vitest run`：15 文件 98 用例全过（form 单测更新为「恢复初始值 + 清错误」语义，新增 `resetFields` 用例）
  - `pnpm lint`：无报错、无警告
  - 浏览器回归（H5 dev）端到端：空值校验 → 报「请输入姓名 / 请输入邮箱」；填合法值 → 通过并弹出成功 message；重置 → 值恢复初始空串、错误清除、结果回到「（未校验）」；**重置后必填字段不再重新报错**（关键回归点）；top / left 标签位置类名正确

  ## 已知平台特性（非 bug）

  重置后输入框 DOM 值不是立即清空——uni-input 对外部 `value` prop 的同步是异步的（约 1 秒内自动追平，任何触发重渲染的操作都会立即纠正）。数据层（model）在 reset 调用时就已正确更新，校验结果可证。

- c523539: # 新增 Grid 栅格（Row / Col 24 列栅格）

  - 新增 `lh-row` + `lh-col` 父子组件（easycom 直接写标签）：gutter（数字或
    `[横向, 纵向]`）、justify / align（两轴独立修饰类，align 的 center 为 middle 兼容别名）、
    wrap、span / offset / push / pull（映射到 `grid-column` 定位，起点钳制在 24 列坐标系内）、
    响应式 xs/sm/md/lg/xl 与 sizes 批量声明。
  - 类名与定位算法全部由 `@lh-ui/share` core 纯函数（`getGridRowClassNames` /
    `getGridColClassNames` / `getColStyle` / `resolveResponsiveSize`）产出，仓内只写
    computed 胶水 + customClass/sx 透传；col 复用 row 的净化样式产物（照 lh-breadcrumb-item 先例）。
  - 【uni-app 差异】`<div>` 换 `<view>`；断点来源换本仓 `useLhBreakpoint`——H5 走 matchMedia，
    小程序无 matchMedia 固定降级 xs（回退规则仍由 share core 决定），文档「平台差异」已登记。
  - 配套：`src/pages/grid` demo 页（7 个 demo block）+ pages.json 路由 + 首页列表
    （demo-pages 守卫三向对齐）、`tests/components/grid.spec.ts` 13 用例、
    registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Image 图片

  - 新增 `lh-image` 组件：`src` / `alt`（TS 层必填）/ `fit` 裁切模式 / `lazy` 懒加载 /
    `preview` 点击预览 / `preview-src-list` 多图预览列表 / `sx` 快速布局，`load` / `error`
    事件与 `error` 插槽（失败占位自定义）。
  - 预览列表归一化（未传 `preview-src-list` 退化为 `[src]`）与状态类名由 `@lh-ui/share`
    core 纯函数（`normalizePreviewList` / `getImageClassNames`）产出，仓内只写 computed 胶水；
    失败占位文案走 share locales 的 `image.error`（九语言齐备）。
  - 【uni-app 差异】预览改走 `uni.previewImage` 原生 API（全端可用，经
    `src/adapter/preview-image` 适配层封装，空列表守卫静默跳过），替代 plus 的自绘
    Viewer 弹层（依赖 teleport + document，小程序不可用，无遮罩 / 关闭按钮自定义能力）；
    `fit` 映射 uni `<image>` 的 `mode`（contain/cover/fill → aspectFit/aspectFill/scaleToFill，
    none → center，scale-down 无等价取 aspectFit）；懒加载用 `<image>` 自带 `lazy-load`
    （替代 plus 的 `loading="lazy"`）；增加 `customClass` prop（自定义类名无法穿透
    styleIsolation）。
  - 配套：`src/adapter/preview-image.ts` 适配层、`src/pages/image` demo 页（基础 / 填充模式 /
    圆角 / 懒加载 / 加载失败 / 点击预览）+ pages.json 路由 + 首页列表（demo-pages 守卫三向
    对齐）、`tests/components/image.spec.ts` 10 用例（uni.previewImage 空桩 mock）、registry
    有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- 18b993b: # Input 首次真正渲染 label，新增 labelPosition / labelWidth

  - **Input label 渲染修复**：`label` prop 此前只在类型里声明、组件未接线（从不渲染），本次首次真正渲染
    label——wrapper 内前置 `lh-input__label` 节点，类名与浮动判定由 `@lh-ui/share` core 纯函数产出。
  - **Input 新增 prop**：`labelPosition`（`'float' | 'top' | 'left' | 'right' | 'bottom'`，默认 `'float'`
    浮动标签——聚焦/有值浮到左上缺口）与 `labelWidth`（仅 left / right 生效，数字按 px、字符串原样）。
    【uni-app 差异】float 的 size 档位垂直微调依赖 `:has`（WXSS 不支持），小程序端仅 medium 档精确、
    其余档位 label 垂直位置略偏；静态位置（top / left / right / bottom）全端可用；textarea + float
    已由内联样式兜底，全端可用。
  - **Form labelPosition 扩为 `'left' | 'right' | 'top' | 'bottom'`**：left / right = 控件左侧标签的
    文字对齐（Element Plus 口径），top = 上方，bottom 为新增（控件下方）；位置类名与 share 样式源对齐
    （`lh-form-item--top` / `--bottom` / `--left` / `--right`）。
  - 文档：input.md 新增「标签位置」小节（五档 vue 示例 + uni-app 差异提示）、Props 表补
    labelPosition / labelWidth 两行；form.md 更新 labelPosition 行并补类名对齐说明；9 语种
    （zh-CN + en/zh-TW/ja/ko/es/fr/ar/ru）同步。

  依赖 `@lh-ui/share` 的 input label 类名/样式与 form 位置类名同步改动（本地联动直接生效）。

- c523539: # 新增 InputNumber 计数器

  - 新增 `lh-input-number` 组件：v-model 计数、`min` / `max` 范围钳制、`step` 步长、
    `step-strictly` 严格步进（四舍五入吸附到 step 网格）、`precision` 精度、`disabled` 禁用、
    `controls` 加减按钮开关、`size` 尺寸、`name` 表单名。
  - 归一化参数（stepStrictly 时 min 收敛到 step 网格等）、步进与提交钳制
    （precision → min/max → stepStrictly）全部由 `@lh-ui/share` core 纯函数
    （`incrementValue` / `decrementValue` / `clampValue` / `shouldDisableIncrement` /
    `shouldDisableDecrement` / `getInputNumberAria`）产出，仓内只写 computed 胶水；
    本组件不消费 locale 文案，`src/adapter/locale.ts` 无需补键。
  - 【uni-app 差异】加减按钮由 view 自绘点击（MP 的 button 无法 reset 默认样式），全端可用；
    提交走「编辑草稿 + 失焦 / confirm 一次性提交」（uni input 无原生 change 事件，
    H5 回车与 MP 键盘「完成」统一触发 confirm，等价 plus 的 change 时机，同值去重——
    MP 端 confirm 后还会再触发一次 blur）；键盘上下键步进仅 H5（条件编译守卫）；
    plus 无长按连点，不私自新增。
  - 配套：`src/pages/input-number` demo 页（基础 / 范围 / 步长与精度 / 尺寸与按钮 / 禁用）+
    pages.json 路由 + 首页列表、`tests/components/input-number.spec.ts` 19 用例、
    registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Layout 布局容器（5 件套）

  - 新增 `lh-layout` + `lh-header` / `lh-aside` / `lh-main` / `lh-footer` 五件套
    （easycom 自动引入；按需引入组件名 `LhLayout` / `LhHeader` / `LhAside` / `LhMain` / `LhFooter`）：
    `direction` 排列方向、含 `lh-aside` 时自动切换垂直布局、Aside `width`（number 按 px / string 带单位）。
  - 逻辑对齐 plus 真源：share core 无 layout 模块（纯 CSS 布局组件），仓内只写
    provide/inject 上下文胶水（Aside 挂载登记 / 卸载注销）+ sx 求值，不持有 core / 样式 / 文案副本。
  - 语义标签统一换成 `view`（WXSS 禁标签选择器），landmark 语义由 `role` 属性补回
    （header `banner`、aside `complementary`、main `main`、footer `contentinfo`），
    多个 aside 可用 `ariaLabel` 区分；子组件无独立 logic，样式复用 `lh-layout/style.css` 净化产物。
  - `scripts/build-styles.mjs` 新增 block 轴逻辑属性降级映射（`border-block-start/end` →
    `border-top/bottom`，与 inline 轴同款物理兜底 + 条件编译逻辑覆盖双发）：
    share 的 layout scss 用到 `border-block-*`，此前未登记会在 `pnpm build:styles` 抛错。
  - 配套：`src/pages/layout` demo 页 + pages.json 路由 + 首页列表、
    `tests/components/layout.spec.ts` 8 用例、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」：小程序页面级 vs 元素级滚动容器语义）+
    `componentItems` 九语言 labels。

- 9f22889: # 补齐 M4.8 低可行 5 组件：Affix / BackTop / Anchor / VirtualList / Table（scroll-view 变体专项）

  - 新增 5 个组件（easycom 自动引入，登记进 registry + 命名导出 + `registry.spec` 有序断言同步）：
    - `lh-affix`：吸顶 / 吸底，固定判定与样式走 share core（`isAffixFixed` / `getAffixFixedStyle`）。
    - `lh-backtop`：返回顶部，可见性走 share core（`isBackTopVisible`），阶段类过渡两端通用。
    - `lh-anchor`：锚点导航，扁平化与活动判定走 share core（`flattenAnchorItems` / `resolveActiveAnchor`）。
    - `lh-virtual-list`：定高 / 动态高度双模式（`computeVirtualRange` / `buildVirtualItems` + `findVirtualRange`），万条渲染。
    - `lh-table`：多级表头、排序、筛选、虚拟滚动、自定义单元格插槽、空态；列宽拖拽与固定列仅 H5。
  - **scroll-view 变体（计划 M4.8 登记的「下轮专项」）**：新增 `src/adapter/scroll.ts`
    滚动适配层（订阅 / 回顶 / 滚到锚点的双端收口）。H5 走 DOM 监听与 scrollIntoView；
    MP 端滚动位置经 `scrollTop` prop 注入、滚动词走事件契约
    （`update:scrollTop` / `update:scrollIntoView` 绑到 scroll-view 属性）或
    `uni.pageScrollTo`。首个全组件双端 scroll-view 化的批次。
  - 样式净化管线（`scripts/build-styles.mjs`）三条新登记：`:nth-*` 整规则 H5-only
    （table 斑马纹 MP 端由模板按行索引补 `--alt` 类 + SFC 内联兜底）、
    `position: sticky` 与固定列修饰类规则 H5-only（WXSS 对表格单元格 sticky 不可靠）、
    块轴 inset / 尺寸类逻辑属性降级映射（`border-block-*-color` / `inset-block` /
    `inline-size` / `min-inline-size` / `max-block-size` 等）。
    顺手修复预存 bug：头注释里的 `*/` 提前终结块注释导致 `pnpm build:styles` 语法错误。
  - 配套：6 个演示页（5 组件 + 补齐唯一的无演示页登记组件 config-provider）+ pages.json +
    首页列表（demo-pages 守卫三向对齐）、5 份组件 spec（32 用例）+ `tests/unit/adapter.spec.ts`
    （adapter 层直测空档填补，15 用例：getRect / platform / scroll / lock-scroll）、
    文档 9 语种 × 5（zh 真源 + 8 译本）+ `componentItems` 九语言 labels。
  - 测试基建：新增 `@vitest/coverage-v8` devDependency 支撑覆盖率报告。

- 9f22889: # M4.9：补齐 plus 对齐缺口 7 组件 + 平台矩阵加列（支付宝 / 抖音小程序，实验性）

  - 对照 plus 注册清单补齐此前计划未登记的 7 个组件（easycom 自动引入，登记进
    registry + 命名导出 + `registry.spec` 有序断言同步）：
    - `lh-result`：四态结果页（success / warning / error / info），状态图标与类名走
      share core，三插槽（title / subTitle / extra）+ 自定义图标。
    - `lh-text`：标题级别 / 语义色 / 修饰 / 省略 / 复制。复制收口到新增
      `src/adapter/clipboard.ts`（H5 `navigator.clipboard` / MP `uni.setClipboardData`）；
      MP 端读不到插槽文本，新增 `copy-text` prop 作为唯一文本来源。
    - `lh-link`：语义类型 / 下划线形态 / 禁用 / 前后缀插槽。`<a>` 降级为 view + `@click`
      （导航交业务层）；aria 属性包按坑 16 摊开绑定。
    - `lh-input-tag`：触发键 / 上限 / 去重 / 点删。MP 端无键盘事件：提交走 `@confirm`
      （完成键），Backspace 删尾与 space / comma 触发守 H5-only；× 按钮点删为 MP 主路径。
    - `lh-autocomplete`：输入即过滤的建议输入框。弹层套 lh-select 的 root-portal +
      两帧度量范式（plus 是手搓 Teleport + fixed）；键盘导航 / Esc 守 H5-only。
    - `lh-mentions`：`@` 触发提及。光标上下文 H5 读原生 `selectionStart`，MP 端以文本
      末尾近似（在已输入文本中间触发提及的场景失效，平台矩阵已登记）。
    - `lh-color-picker`：饱和度板 / 色相 / 透明度三拖拽轴照 lh-slider 的元素级
      touchstart/move/end 范式（H5 另走 document 级鼠标监听，条件编译守卫）；
      面板内 hex/rgb 输入走 `@confirm` / `@blur` 提交；颜色数学全部复用 share 纯函数。
  - **平台加列（支付宝 + 抖音小程序，🧪 实验性——编译期门禁可过，真机回归待使用者）**：
    `platform.ts` 新增 `LH_IS_MP_ALIPAY` / `LH_IS_MP_TOUTIAO` 编译期常量；**修复既有缺陷**
    `getLhLibVersion()` 只覆盖微信（支付宝端 root-portal 恒渲染空节点，现按基础库版本
    正确降级）；manifest.json / package.json 加两端平台段与构建脚本。已知限制登记：
    支付宝 `selectorQuery.in()` 无效（同页多实例度量串节点风险）、抖音无 root-portal
    （弹层页内 fixed）、`uni.pageScrollTo({ selector })` 两端支持度不一。
  - 样式净化管线（`scripts/build-styles.mjs`）新增 `:has()` 整规则 H5-only
    （input-tag 的聚焦边框 `:has(...input:focus)`，WXSS 完全不支持），
    `verify-wxss.mjs` 同步加禁。依赖 share 仓补 `.lh-color-picker__clear` 样式段
    （plus 此前同样裸奔，share 仓已留 changeset）。
  - 配套：7 个演示页 + pages.json + 首页列表（demo-pages 守卫三向对齐）、7 份组件 spec、
    平台矩阵 / 回归清单 / 计划文档 §二矩阵加两列 + §十四 M4.9 里程碑 + §二十 D-11
    偏离登记、`componentItems` 九语言 labels、文档 9 语种 × 7 组件
    （见 `docs/guide/platform.md` 的支付宝 / 抖音限制速查）。

- 513b8cb: # M5.1：鸿蒙端（APP-HARMONY）实验性加列

  - 平台矩阵新增**鸿蒙端**列：uni-app 编译到 HarmonyOS NEXT 的 app 通道（非小程序），
    渲染层为 **ArkWeb（WebView）**——CSS 兼容在所有端里最宽松（`page` / fixed / 完整
    web CSS 可用），`root-portal` 概念不适用。交付深度 🧪 实验性（同支付宝 / 抖音口径）：
    编译期门禁通过，真机回归待使用者（DevEco Studio 5.x + 鸿蒙 API 12+）。
  - 工程配置：`manifest.json` 加 `app-harmony` 段（`bundleName: top.lhgb.ui.uniapp`，
    家族反域名规范；签名留空，hap 打包交使用者）；`package.json` 加
    `dev:app-harmony` / `build:app-harmony` 脚本。
  - `src/adapter/platform.ts` 新增 `LH_IS_APP_HARMONY` 编译期常量（IIFE 套路）；
    `getLhLibVersion()` 不动（鸿蒙无 root-portal 版本门槛，兜底分支自动返回 null）。
  - `lh-root-portal.vue` **零改动**：鸿蒙自动落页内 fixed 分支（ArkWeb 下 fixed 完整
    可用）；后续真机回归通过后可评估并入 H5 的 teleport 分支（计划文档 §二十
    D-13 后续评估项）。
  - devDependencies 补 `@dcloudio/uni-app-plus`（同 `alpha-5030620261106001`）：
    `uni-cli-shared` 在 app 系编译时引用其运行时模块，与是否做 app-plus 产物无关；
    dep-check 全家桶清单 9 → 10 包同步纳入。
  - 验证（AI 代跑用户授权）：`pnpm build:app-harmony` 编译冒烟通过（`DONE Build
complete.`）；`pnpm test` 回归（vitest 是 H5 语义，鸿蒙差异测不出）。
  - 文档：计划文档 §二矩阵加鸿蒙列 23 行 + 平台范围表述 + §十四 M5.1 里程碑 +
    §二十 D-13 决策登记（调研结论 / 保守落位理由 / 工具链门槛）；`docs/guide/platform.md`
    加鸿蒙行与「鸿蒙端的具体限制」小节；`docs/guide/mp-regression.md` 加鸿蒙回归
    章节（DevEco 打开方式 + 差异走查重点）；AGENTS.md 平台范围同步；
    verify-wxss 头注释覆盖口径「四端」→「五端」。

- 513b8cb: # M5.2：飞书（MP-LARK）+ QQ（MP-QQ）实验性加列

  - 平台矩阵新增**飞书小程序（MP-LARK）**与 **QQ 小程序（MP-QQ）**两列（🧪 实验性，
    同支付宝 / 抖音 / 鸿蒙口径：编译期门禁通过，真机回归待使用者）。
  - 工程配置：`manifest.json` 加 `mp-lark` / `mp-qq` 两段（同 mp-weixin 模板）；
    `package.json` 加 `dev:mp-lark` / `build:mp-lark` / `dev:mp-qq` / `build:mp-qq`
    四条脚本；devDependencies 加 `@dcloudio/uni-mp-lark` / `@dcloudio/uni-mp-qq`
    （钉死 `3.0.0-alpha-5030620261106001`，全家桶同构建号），dep-check 清单
    10 → 12 包同步纳入。
  - `src/adapter/platform.ts` 新增 `LH_IS_MP_LARK` / `LH_IS_MP_QQ` 编译期常量
    （IIFE 套路）；`getLhLibVersion()` 不动（两端均无 root-portal，兜底分支返回
    null）；**lh-root-portal.vue 零改动**——两端同抖音自动落页内 fixed 分支。
  - **QQ 官方 wiki 文档取证**（q.qq.com，AI 代跑用户授权的「编译 + 文档取证」深度）：
    ① QSS 原文「QQ 小程序同时兼容 WXSS 样式语言……QSS 具有 CSS 大部分特性。
    与 CSS 相比扩展尺寸单位与样式导入」（另注 iOS 8 及以下 flexbox 需
    `display: -webkit-flex`）；② `SelectorQuery.in(Component component)` 原文
    「将选择器的选取范围更改为自定义组件 component 内。（初始时选择器仅选取页面
    范围的节点）」——in() 支持坐实；③ `qq.pageScrollTo` 官方参数表仅
    `scrollTop`（必填）+ `duration`（默认 300）+ 回调——**无 selector 坐实**，
    anchor 的 scroll-view 内定位走 `update:scrollIntoView` 事件契约。飞书开放
    平台文档站无法渲染，以 uni-app 官方兼容表 + Taro lark 插件（.ttml/.ttss）
    证据链为准，真机回归兜底。
  - 验证（AI 代跑用户授权）：`pnpm build:mp-lark` / `pnpm build:mp-qq` 编译冒烟均
    通过（`DONE Build complete.`）；**758 单测全过**（72 文件）+ verify:wxss
    69 文件零违规 + dep-check exit=0。
  - 文档：计划文档 §二矩阵加两列 23 行 + 平台范围 + M5.2 里程碑 + §二十 D-14
    决策登记（调研结论 + 取证原文 + 保守落位）；`docs/guide/platform.md` 加两行、
    两列与「飞书 / QQ 的具体限制」小节；`docs/guide/mp-regression.md` 加飞书/QQ
    回归章节；AGENTS.md 平台范围与包数同步；verify-wxss 覆盖口径「五端」→「七端」。

- 513b8cb: # M5.3：百度（MP-BAIDU）+ 京东（MP-JD）+ 快手（MP-KUAISHOU）实验性加列 & 全端集成冒烟

  - 平台矩阵新增**百度 / 京东 / 快手**三列（🧪 实验性，同既有五端口径：编译期
    门禁通过，真机回归待使用者）。**360 小程序因无 vue3 编译包**（npm 只停在
    `2.0.2-alpha`）排除，无法纳入全家桶同构建号口径（决策见计划 §二十 D-15）。
  - 工程配置：`manifest.json` 加 `mp-baidu` / `mp-jd` / `mp-kuaishou` 三段；
    `package.json` 加 `dev / build:mp-baidu|mp-jd|mp-kuaishou` 六条脚本；
    devDependencies 加 `@dcloudio/uni-mp-baidu` / `uni-mp-jd` / `uni-mp-kuaishou`
    （钉死 `3.0.0-alpha-5030620261106001`，全家桶同构建号），dep-check 清单
    12 → 15 包同步纳入。
  - `src/adapter/platform.ts` 新增 `LH_IS_MP_BAIDU` / `LH_IS_MP_JD` /
    `LH_IS_MP_KUAISHOU` 编译期常量（IIFE 套路；平台标识符经 uni-app 官方文档
    原文取证）；`getLhLibVersion()` 不动；**lh-root-portal.vue 零改动**——三端
    同抖音自动落页内 fixed 分支。
  - **新增 `scripts/build-smoke.mjs`（本仓首个可复用集成测试）**：`pnpm smoke`
    顺序构建 H5 + 九端产物，逐端断言——构建退出码 0（模板编译错误如 v-bind
    对象 / aria 包未摊开会直接挂构建）、入口文件齐（MP 端 `app.json` /
    `app.js`、鸿蒙 `manifest.json`、H5 `index.html`）、`app.json` pages 非空且
    每页有产物模板文件（pages.json ↔ SFC ↔ easycom 链路）、产物模板 / 样式 /
    json 无残留条件编译指令字面量。支持 `--only` / `--json`，退出码 0/1。
    真机 / 模拟器 UI 验证不在此范围（仍需各端开发者工具，留给使用者）。
  - 文档取证：百度 / 京东 / 快手官方文档站均为 JS 渲染站无法取证（同飞书），
    能力登记一律保守——弹层页内 fixed、样式按 WXSS 最严口径、锚点走
    `update:scrollIntoView` 事件契约；verify-wxss 覆盖口径「七端」→「十端」。
  - 验证（AI 代跑用户授权）：**全端冒烟 10/10 通过**（9 个 MP 端 pages 数 65、
    无残留条件编译指令；H5 `index.html` 齐）；**758 单测全过**（72 文件，
    `--maxWorkers=2`：本机内存紧张，全并发会崩）+ verify:wxss 69 文件零违规 +
    typecheck 零错误。
  - 文档：计划文档 §二矩阵加三列 + 平台范围 + §十一第 16 条 + M5.3 里程碑 +
    §二十 D-15；`docs/guide/platform.md` 加三行（+ 360 🚫 行）、矩阵重建为
    12 列 21 行（原表残缺，借机补齐）与「百度 / 京东 / 快手的具体限制」小节；
    `docs/guide/mp-regression.md` 加三端回归章节；AGENTS.md 平台范围与包数同步。

- c523539: # 新增 Menu 导航菜单

  - 新增 `lh-menu` / `lh-menu-item` / `lh-sub-menu` / `lh-menu-item-group` 组件：
    页面与功能导航菜单，支持竖向（默认）与横向两种布局，子菜单可递归嵌套；
    选中态由 `v-model` 承载，展开态可受控（`openeds`）也可非受控（`default-openeds`）。
  - Props 概括：`modelValue` 当前激活项、`mode` 布局模式（horizontal / vertical）、
    `collapse` 竖向折叠为图标条、`defaultOpeneds` 默认展开（非受控）、`openeds` 受控展开、
    `uniqueOpened` 手风琴（同时只展开一个子菜单）；MenuItem 的 `index` 唯一标识与
    `disabled` 禁用（保留 aria-disabled 语义）、SubMenu 的 `title` 标题、
    MenuItemGroup 的 `title` 分组标题（仅视觉分组，不参与展开逻辑）；
    事件 select / open / close / update:modelValue / update:openeds，
    SubMenu 另有后代选中 select（路径含本级 index），MenuItem 另有 click。
  - 【uni-app 差异】竖向模式（含子菜单内联展开、手风琴、受控 v-model / openeds）
    为纯 CSS + provide/inject 实现，H5 与微信小程序行为一致；
    横向模式超出容器时滚动由自身 `overflow-x` 承载（不套 `scroll-view`，
    避免内层 `uni-scroll-view-content` 破坏 share scss 的 flex 直系子结构）；
    横向 / 折叠模式的飞出面板由 plus 的 `<teleport to="body">` 改为 `lh-root-portal`
    承载（低版本页内 fixed 兜底），定位走两帧异步度量，嵌套层级从右侧飞出；
    hover 展开与键盘导航（APG menu 模式）仅 H5，由条件编译守卫不调用，MP 包无死代码；
    进出过渡未绑定（内联面板展开动画为纯 CSS grid-template-rows 0fr/1fr）。
  - 配套：文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Notification 通知服务

  - 新增 notification 命令式服务（挂载点模式，与 message / loading 同款）：`useLhNotification()`
    提供 `success` / `info` / `warning` / `danger` 四个语义方法（error 与 plus 一致不单独暴露）+
    `close` / `closeAll` / `config`，直接调用接收 `LhNotificationOptions`
    （`title` / `content` / `type` / `duration` / `position` / `showClose` / `sx` / `onClick` / `onClose`）。
  - 新增 `<lh-notification />` 挂载点组件：按 `position` 把记录分组渲染到视口四角
    （`groupNotificationsByPosition` 等渲染决策全部由 `@lh-ui/share` core 纯函数产出，
    仓内只写 computed 胶水）；未放挂载点时开发期 `console.error` 明确告警，不静默降级；
    挂载点卸载时清空队列并触发各条 `onClose`。
  - 【uni-app 差异】无 `appendTo`（MP 无 DOM 挂载概念）；plus 的 `createApp + mount 到 body`
    改为「模块级单例 store + 挂载点组件」；进出动画降级为直接增删节点
    （`transitionend` 在 MP 不可靠）；可点击卡片不移植 tabindex / 键盘触发。
  - 配套：`src/pages/notification` demo 页（语义 / 位置 / 定制 + 本页挂载点）+ pages.json 路由 +
    首页列表（demo-pages 守卫三向对齐）、`tests/components/notification.spec.ts` 8 用例、
    `tests/unit/services.spec.ts` 补 3 条服务告警 / 清理用例、registry 命名导出登记
    （挂载点组件不进 lhComponents，照 message / loading 先例）、文档 9 语种
    （zh-CN 真源 + 8 译本）+ `serviceItems` 九语言 labels、message.md 过期的
    「Notification 首版缺席」提示改为指向新服务。

- c523539: # 新增 Pagination 分页（M4 批次）

  - 新增 `lh-pagination` 组件（easycom 自动引入）：`v-model:current` 受控当前页、
    `total` / `page-size` / `page-sizes`、`show-total` / `show-size-changer` / `show-jumper`、
    `simple` 紧凑模式、`disabled` 整体禁用，与 plus 仓 API 完全一致
    （total / pageSize / current / pageSizes / showTotal / showSizeChanger / showJumper /
    simple / disabled / sx）。
  - 页码区间（首末页常驻 + 当前页两侧吸附 + 省略号）、页码钳制与总页数全部由
    `@lh-ui/share` core 纯函数（`getPaginationRange` / `clampPage` / `getPageCount` /
    `getPaginationItemAria`）产出；文案走 share locales 的 `pagination.*` 键
    （九语言齐备，仓内不持有文案），仓内只写响应式胶水。
  - 平台差异（已登记进组件文档「平台差异」）：标签换 `view` / `<text>`（WXSS 禁标签选择器），
    触摸交互全端可用；条数切换的 `<select>` 换 uni 内置 `<picker mode="selector">` 承载，
    change 取值走 event.detail.value（选项下标）；跳页输入提交统一在 confirm / 失焦
    （uni input 无原生 change，输入事件取值走 event.detail.value，同 lh-input-number 先例），
    原生 min / max 不透传、页码一律由 core 的 clampPage 钳制，空串 / 非法数字不跳页
    （plus 对清空后失焦会钳回第 1 页，此处收紧为不发事件）；share 样式源的禁用样式写在
    `&:disabled` 伪类上（只匹配 button），view 无此伪类，按同一令牌
    （`--lh-disabled-text-color`）在 SFC 内联补 `lh-pagination__btn--disabled` 类规则
    （同 lh-segmented / lh-input-number 内联兜底先例，不进净化产物）。
  - 配套：`src/pages/pagination` demo 页（基础 / 总数与条数切换 / 跳页 / 简洁模式 / 受控 /
    条数与禁用）+ pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/pagination.spec.ts`（页码区间与省略号 / v-model / 前后翻页越界禁用 /
    simple / showTotal / 跳页提交与钳制 / picker 条数切换与当前页钳制 / disabled / aria /
    sx 等 15 用例）、registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本，含
    「平台差异」小节）+ `componentItems` 九语言 labels。
  - 组件 `style.css` 为构建产物（`pnpm build:styles` 生成，未手写）。

- c523539: # 新增 Popconfirm 气泡确认框

  - 新增 `lh-popconfirm` 组件：`title` / `description`（或 content 插槽）确认内容、
    `type` 三档语气图标（info / warning / danger 默认）、`placement` 12 方位、
    `trigger`（click 全端 / hover / focus 仅 H5、MP 降级点击切换 / manual 受控 v-model:visible）、
    `confirm-text` / `cancel-button-text` 文案覆盖、`disabled` / `show-icon` /
    `confirm-button-type`，事件 confirm / cancel / update:visible / show / hide，
    编程式 show / hide / toggle。
  - 弹层走 `lh-root-portal` + 两帧异步度量（先隐藏量尺寸 → computePosition 定位 → 显示，
    防闪烁），定位/触发/类名/aria 全部由 `@lh-ui/share` core 纯函数产出，零拷贝；
    按钮文案走 share locales 的 `popconfirm.confirm` / `popconfirm.cancel`（九语言齐备）。
  - 【uni-app 差异】MP 无 hover / focus 语义，降级为点击切换；`teleportTarget` 不支持
    （统一由 root-portal 承载）；Esc / focus-trap / 进出过渡 / scroll-out 收起仅 H5 或未移植，
    与 Dialog / Popover / Dropdown 同款；语义为 `role="alertdialog"`（Escape 视为取消）。
  - 配套：`src/pages/popconfirm` demo 页（基础 / 三种语气 / 自定义文案与方位 / 受控显隐）+
    pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/popconfirm.spec.ts`、文档 9 语种（zh-CN 真源 + 8 译本）+
    `componentItems` 九语言 labels。

- c523539: # 新增 Popover 弹出框

  - 新增 `lh-popover` 组件：`placement` 12 方位、`trigger` 四种触发（click / hover / focus / manual）、
    `title`（prop + title 插槽回退）、`content` 富内容插槽、`width` / `popperClass` / `arrow` / `disabled`、
    `showAfter` / `hideAfter` 显隐延迟、`v-model:visible` 受控与 `show` / `hide` / `toggle` 编程式暴露。
  - 类名、方位默认值、显隐延迟、宽度样式与触发器 / 弹层 aria 属性包全部由 `@lh-ui/share` core 纯函数
    （`getPopoverClass` / `getPopoverWidthStyle` / `getDefaultDelay` / `getPopoverTriggerAria` /
    `getPopoverPopperAria`）产出，仓内只写 computed 胶水；定位复用 `useLhPopper` 两帧度量，
    箭头偏移由胶水把定位结果的 `arrowOffset` 写入 `--lh-arrow-offset`。
  - 【uni-app 差异】无 `teleportTarget`（弹层由 lh-root-portal 承载）；MP 端无 hover / focus 语义，
    两种触发降级为点击 / 触摸切换，显隐延迟仅 H5 的 hover / focus 生效；Esc 关闭仅 H5
    （文档级监听 + 弹层顺序栈，多弹层叠加只关栈顶）；焦点圈（focus-trap）与触发器滚出视口自动收起
    （scroll-out）不移植；aria 属性包逐键摊开绑定（MP 模板不支持 v-bind 对象）。
  - 配套：`src/pages/popover` demo 页（基础 / 触发方式 / 方位 / 富内容 / 更多属性）+ pages.json 路由 +
    首页列表（demo-pages 守卫三向对齐）、`tests/components/popover.spec.ts` 13 用例、
    registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Rate 评分

  - 新增 `lh-rate` 组件：v-model 评分、`max` 星数上限（钳制 [0, max]）、`allow-half` 半星、
    `readonly` 只读（role=img + 星级 aria-label）、`show-score` / `score-template` 分数文本、
    `character` 自定义字符、`disabled` 整组禁用。
  - 填充档位（full/half/empty）、钳制、步进与类名全部由 `@lh-ui/share` core 纯函数
    （`clampRate` / `getStarFill` / `stepRate` / `getRateClassNames` / `getRateAriaText`）产出，
    仓内只写 computed 胶水；分数文案走 share locales 的 `rate.stars`（九语言齐备）。
  - 【uni-app 差异】星星载体 `<button>` 换 `<view role="radio">`（MP 的 button 无法 reset 默认样式），
    禁用由点击守卫 + `--disabled` 修饰类 + `aria-disabled` 表达；半星命中依赖 offsetX 仅 H5 生效，
    小程序点击退化整星；键盘步进仅 H5（方向键 / Home / End，步进算法复用 core 的 stepRate）。
  - 配套：`src/pages/rate` demo 页（基础 / 半星 / 只读与分数 / 自定义 / 禁用）+ pages.json 路由 +
    首页列表（demo-pages 守卫三向对齐）、`tests/components/rate.spec.ts` 11 用例、
    registry 有序数组登记、文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Segmented 分段器（M4.6 高可行批次）

  - 新增 `lh-segmented` 组件（easycom 自动引入）：`v-model` 受控选中值、`options`
    数据驱动（字符串快捷写法或 `{ label, value, disabled }` 对象）、单项 / 整组禁用、
    `block` 撑满容器平分宽度，与 plus 仓 API 完全一致（modelValue / options /
    disabled / block / sx）。
  - 选项规范化、类名与无障碍属性全部由 `@lh-ui/share` core 纯函数
    （`normalizeSegmentedOptions` / `getSegmentedClassNames` / `getSegmentedAria` /
    `getSegmentedItemAria`）产出；方向键导航复用 core/shared 的
    `getNextListIndex` / `getRovingTabIndex`（首尾循环 + 跳过禁用项），仓内只写响应式胶水。
  - 平台差异（已登记进组件文档「平台差异」）：标签换 `view`（WXSS 禁标签选择器），
    触摸交互全端可用；选中滑块为纯 CSS 过渡、不依赖 transitionend（MP 端该事件不可靠，
    本仓动效组件一律用 setTimeout 对齐，分段器则无需任何 JS 编排）；方向键导航仅 H5
    （SFC 的 @keydown 由条件编译守卫，MP 包内不调用）；share 样式源的禁用样式写在
    `&:disabled` 伪类上（只匹配 button），view 无此伪类，按同一令牌
    （`--lh-disabled-text-color`）在 SFC 内联补 `lh-segmented__option--disabled`
    类规则（同 lh-spinner / lh-empty 内联兜底先例，不进净化产物）。
  - 配套：`src/pages/segmented` demo 页（基础 / 对象选项 / 禁用项 / 整组禁用 / 块级宽度）
    - pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
      `tests/components/segmented.spec.ts`（选中切换 / v-model / disabled 项 / roving
      tabindex / 方向键 / block / 空组等 12 用例）、registry 有序数组登记、
      文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」小节）+ `componentItems` 九语言 labels。
  - 组件 `style.css` 为构建产物（`pnpm build:styles` 生成，未手写）。

- c523539: # 新增 Slider 滑块组件

  - 新增 `lh-slider` 组件：轨道自绘滑块，`modelValue`（单滑块标量 / 范围模式二元组）、
    `min` / `max` / `step`（步长吸附）、`range`（双滑块范围选择，拖动交叉时两端自动交换，
    值始终保持 `[早, 晚]`）、`disabled`、`showInput`（轨道右侧回显数值）、
    `size`、`marks`（刻度标记，按数值排序）、事件 update:modelValue / change
    （拖动松手或键盘步进时触发）。
  - 取值 / 钳制 / 步长吸附 / 刻度排序 / 类名 / 无障碍契约完全消费 `@lh-ui/share` core
    纯函数（clampValue / getValueFromPosition / getPositionFromValue / buildMarksList /
    getSliderClassNames / getSliderThumbAria / getNextRangeValue），零拷贝；
    thumb 的 aria-label 走 share locales 的 `slider.thumb` / `slider.thumbStart` /
    `slider.thumbEnd` 键，九语言齐备，无需本仓补键。
  - 【uni-app 差异】拖动载体：plus 在 thumb 上挂 mousedown / touchstart 后把 move / up
    监听接到 document；MP 没有 document，touch 事件改为直接挂在 thumb wrapper 上
    （MP 的 touchmove / touchend 沿 touchstart 目标节点派发），H5 保留 document 级鼠标
    监听（startMouseDrag 内条件编译守卫，MP 包无死代码）。位移计算：plus 用同步
    getBoundingClientRect；MP 只有异步 SelectorQuery，改走 adapter 的 getSingleLhRect
    ——度量按拖拽会话缓存（touchstart 预热），但语义上值更新比触碰晚一帧
    （已在文档「平台差异」登记异步语义）。键盘步进（方向键 / Home / End /
    PageUp / PageDown）仅 H5（SFC 侧条件编译守卫）；aria 属性包按本仓惯例摊开逐项
    显式绑定（MP 模板编译器不支持 v-bind 对象）。
  - 严格对齐 plus 真源，不私自新增能力：plus 无 `vertical`（竖向轨道）与 tooltip 气泡，
    本仓同样不提供（需要竖向可旋转外层容器、需要数值提示可用 show-input 常显），
    已在文档「平台差异」登记决策。
  - 配套：`src/pages/slider` demo 页（基础 / 范围 / 步长与刻度 / 禁用 /
    显示数值 / 自定义范围与尺寸）+ pages.json 路由 + 首页列表（demo-pages 三处对齐）、
    `tests/components/slider.spec.ts`（15 例：渲染、受控回显、范围与交换、
    步长吸附、touch 与鼠标拖动提交、禁用、键盘步进、aria 契约）、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Spinner 加载圈（P1 扩展组件）

  - 新增 `lh-spinner` 组件（easycom 自动引入）：五种尺寸（mini / small / medium / large /
    x-large，直径由 share core 的 `LH_SPINNER_SIZE_PX` 统一映射）、`color` 自定义颜色
    （未传时继承 currentColor）。
  - 类名与尺寸映射全部由 `@lh-ui/share` core 纯函数（`getSpinnerClassNames`）产出，
    仓内只写响应式胶水；无新增文案键（share locales 无 spinner 相关键）。
  - 【平台差异】旋转动效为纯 CSS animation，全端可用：H5 端渲染 svg 描边环
    （`stroke-dasharray` 双动画，与 plus 同构）；小程序不支持 svg 模板标签，改用
    `view` + `border` 圆环（三边着色约四分之三弧、描边宽度按直径 10% 内联，最小 1px）。
  - 配套：`src/pages/spinner` demo 页 + pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/spinner.spec.ts`、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」小节）+ `componentItems` 九语言 labels。
  - 顺带补 `componentItems` 遗漏的 `descriptions` 侧边栏条目（此前 descriptions 文档九语种
    齐备但未挂侧边栏），并补齐 fr / ru 两语的 descriptions 文档。
  - 组件 `style.css` 为构建产物（`pnpm build:styles` 生成，未手写）；小程序端圆环样式为
    SFC 内联（不进净化产物，同 lh-empty 先例）。

- c523539: # 新增 Statistic 统计数值（P1 扩展）

  - 新增 `lh-statistic` 组件（easycom 自动引入）：title 标题、value 数值、precision 小数精度、
    separator 千位分隔（空串关闭分组）、prefix / suffix 前后缀（含同名插槽）。
  - 格式化逻辑由 `@lh-ui/share` core 纯函数（`formatStatisticValue`）产出，超大整数（超出
    `Number.MAX_SAFE_INTEGER`）走字符串路径不丢精度，非数值字符串按原文展示；仓内只写
    响应式胶水，不复制 core 实现，无新增文案键（share locales 无 statistic 相关键）。
  - 配套：`src/pages/statistic` demo 页 + pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/statistic.spec.ts` 9 用例、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」小节）+ `componentItems` 九语言 labels。
  - 【平台差异】纯展示组件，全端可用，不触及平台 API；不含数字滚动动画（count-up），
    若后续引入须以 setTimeout 对齐时长（transitionend 在小程序不可靠）。
  - 组件 `style.css` 为构建产物（`pnpm build:styles` 生成，未手写）。

- c523539: # 新增 Steps 步骤条（P1 扩展组件）

  - 新增 `lh-steps` + `lh-step` 父子组件（easycom 自动引入）：`v-model:current` 当前步骤、
    `direction` 横纵向、`status` 整体状态覆盖、`clickable` 可点击导航（已完成 / 进行中步骤
    可点、等待中步骤不可点）、`icon` 自定义图标与图标插槽、标题 / 描述 prop 与插槽。
  - 状态派生、类名与 aria 属性全部由 `@lh-ui/share` core 纯函数（`getStepStatus` /
    `getStepClassNames` / `getStepsLineLastIndices` / `getStepAria`）产出，仓内只写响应式
    胶水；无障碍名称走 share locales 的 `steps.step` / `steps.finish` / `steps.error`
    （九语言齐备，仓内不持有文案）。
  - **连接线机制平台适配（已登记进 build-styles 与两处文档「平台差异」）**：share 源的连接线
    靠结构性 `:not(:last-child)` 只画非末项，WXSS 不支持 `:not()`，`scripts/build-styles.mjs`
    新增显式剥离规则（`:not(:last-child)` → 删除），末项 / 行末项的隐藏交给 `--line-last`
    类：横向经 `getLhRect` 适配层度量折行（H5 document 查询 / MP 异步 createSelectorQuery），
    纵向直接标记全局末项并由 `lh-steps` SFC 适配样式补一条 `::before` 隐藏规则。
  - 配套：`src/pages/steps` demo 页 + pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/steps.spec.ts` 15 用例、registry 登记、文档 9 语种（zh-CN 真源 + 8 译本）+
    `componentItems` 九语言 labels + `docs/guide/differences.md` 平台差异登记。

- c8b9a85: 跟随 share 仓命名规范收敛，同步本仓全部引用（breaking rename，机械替换）

  `@lh-ui/share` 已把非第三方公共符号补齐 `LH` 前缀（见 share 的 `lh-prefix-naming` changeset），
  本仓同步消费侧改名，本地联动即时生效：

  - `SxProps` → `LhSxProps`（`components/lh-*` 全量组件 Props 声明）
  - `ComputePositionOptions` → `LhComputePositionOptions`、
    `PopperPosition` → `LhPopperPosition`（`src/adapter/popper.ts`）
  - `LocalePath` → `LhLocalePath`（`src/adapter/locale.ts` 再导出）

  顺带收掉一处重复声明：`src/adapter/getRect.ts` 原本本地重复声明了 `DOMRectLike`，
  share 改名后本仓改为 `export type { LhDOMRectLike } from '@lh-ui/share/core/shared/popper'`
  直接复用权威类型，度量结果与 `computePosition` 入参类型同源，不再有两份声明。

  用户侧迁移：从 `@lh-ui/uniapp` 引入的类型名按上表改 import 即可；`zhCN` / `enUS` 不变。

- c523539: # 新增 Tabs 标签页（父子组件）

  - 新增 `lh-tabs` + `lh-tab-pane` 父子组件（easycom 自动引入）：`v-model` 受控激活、
    `type`（line 线条 / card 卡片）、`tabPosition`（top / bottom）、`closable` 可关闭、
    `addable` 新增按钮、页签 `disabled` 禁用（modelValue 指向禁用项时回退首个可用页签）。
  - 选中态、禁用态、移除后联动激活等纯逻辑全部由 `@lh-ui/share` core 纯函数
    （`getTabsClassNames` / `resolveActiveName` / `getNextActiveName` / `getNameAfterRemove`）产出，
    仓内只写响应式胶水；页签记录沿用 plus 的「插槽 vnode 同步收集」方案（下钻 v-for / template）。
  - 【平台差异】页签头由 `scroll-view` 承载（MP 端 `enable-flex` 保证不收缩不换行的横向滚动）；
    roving tabindex 键盘导航（方向键 / Home / End / Delete）仅 H5，由 `LH_IS_H5` 编译期守卫；
    选中下划线为纯 CSS 过渡、不依赖 `transitionend`；`tab-remove` / `tab-add` 只抛事件，
    页签节点增删由业务层维护（与 plus 一致）。
  - 【移植决策】plus 真源与 share core 尚未提供 `lazy`、`before-leave`、`editable`、
    `border-card`，本次严格对齐真源、未引入未定义 API，差异已登记在文档「平台差异」。
  - 子面板样式复用容器 style.css（照 lh-breadcrumb-item 先例，无独立样式产物）。
  - 配套：`src/pages/tabs` demo 页 + pages.json 路由 + 首页列表、
    `tests/components/tabs.spec.ts` 11 用例、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。
  - **待手动验证**：`pnpm build:styles` 生成 `src/components/lh-tabs/style.css`
    （构建产物，未手写）后，跑 `pnpm vitest run tests/components/tabs.spec.ts`、
    `pnpm verify:wxss`、`pnpm typecheck`。

- c523539: # 新增 TimePicker 时间选择器组件

  - 新增 `lh-time-picker` 组件：时/分/秒三列面板式选择，`modelValue` 绑定 `Date`，
    点击列项即时落位（面板不关），底部「此刻 / 确定」提交；
    `format`（含 `ss` 才显示秒列，占位符也按 format 生成）、`disabled`、`clearable`、
    `placeholder`、`start` / `end`（小时列范围约束，超范围的已有选中值与「此刻」
    均收敛回区间）、`step-hour` / `step-minute` / `step-second`、`readonly`、
    `arrowControl`、`size`、`customClass` / `themeVars` / `sx`；
    事件 update:modelValue / change。
  - 【uni-app 差异】MP 端滚轮改为 scroll-view 列面板：每列（时/分/秒）是一个独立的
    `scroll-view`（`scroll-y`）纵向滚动（MP 的 view 无可靠溢出滚动），选中项由
    `scroll-into-view` 自动滚入视口（MP 无 scrollIntoView API）；未使用任何原生
    `<picker mode="time">`——原生控件无法做范围约束 / 步进 / 自定义列与底部操作条，
    与 share core 的列生成（generateTimeColumn / filterTimeColumnByRange 等）
    也无法对齐。plus 的滚轮步进（`@wheel.prevent` 拦截）未移植，列内滚动交给
    scroll-view 原生滚动；键盘导航（触发器 Enter/Space/方向键开面板、面板内
    ↑↓ 按 step 步进 / ←→ 跨列 / Enter 确认 / Escape 关闭）仅 H5，函数体由条件编译
    裁剪、函数本身双端存在（与 popover / dropdown / cascader 同款）；arrowControl
    箭头按钮仅 H5 渲染（编译期 `LH_IS_H5` 守卫）；点击外部关闭由页内透明遮罩承载。
    触发器图标改用语义更贴切的 `clock`（plus 用 `date`）。
  - 纯逻辑完全消费 `@lh-ui/share` core time-picker 纯函数
    （generateTimeColumn / formatTime / extractTime / createDateTime / isValidTime /
    getHourRange / filterTimeColumnByRange / wrapTimeValueInRange / clampTimeValue /
    getTimePickerTriggerAria），零拷贝；文案全部走 share locales 的 `timepicker.*`
    键（九语言齐备，本仓无需补键）。
  - 配套：`src/pages/time-picker` demo 页（基础含秒 / 时分格式 / 时间范围 /
    禁用 / 步进 / 占位与清除）+ pages.json 路由 + 首页列表（三处对齐）、
    `tests/components/time-picker.spec.ts`（15 例：占位符生成与回显、面板开合与
    aria 契约、format 控制列数、范围与步进过滤、选中激活态与确定事件、此刻与
    范围收敛、清除、禁用、遮罩关闭、Escape 关闭、重复点击开合）、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。

- c523539: # 新增 Timeline 时间线（父子组件）

  - 新增 `lh-timeline` + `lh-timeline-item` 父子组件（easycom 自动引入）：
    `mode`（left 左侧时间线 / alternate 左右交替，序号奇偶决定侧别）、
    条目 `timestamp`（文本或 `#timestamp` 插槽）、`type`（primary / success / warning / danger
    语义着色圆点边框）、`hollow` 空心节点、`#dot` 自定义圆点插槽。
  - 容器与条目类名、侧别、末项判定全部由 `@lh-ui/share` core 纯函数
    （`getTimelineClassNames` / `getTimelineItemClassNames` / `getTimelineSide`）产出，
    仓内只写 provide/inject 响应式胶水；条目脱离容器单用时按 left 模式、视为唯一节点渲染。
  - 【平台差异】纯展示组件：无事件、无受控状态、无度量与平台 API 调用，H5 / 微信小程序
    两端完全可用且表现一致；`<ol>/<li>` 语义列表改由 `<view>` 承载（WXSS 标签选择器禁用），
    以 `role="list"` / `role="listitem"` 保留列表语义；连接线与中央轴线均为 CSS 伪元素，
    不依赖 JS 度量，`alternate` 交替由序号奇偶 + flex 方向实现。
  - 【WXSS 净化】share 样式源的 `.lh-timeline__item:not(.lh-timeline__item--last)` 在
    `build-styles.mjs` 新增「`:not()` 同族修饰类剥离」规则（WXSS 不支持 `:not()`，
    verify-wxss 硬卡）：剥离后遮蔽语义由同块内特异度不低于它的
    `.lh-timeline__item--last::before` 规则接管，两端渲染结果不变；含 `:hover` 的
    `:not()` 规则不受影响（本就整块进 H5），其余 `:not()` 形态（如结构性伪类）不处理、不静默吞掉。
  - 【移植决策】plus 真源与 share core 目前尚未提供 `placement`（时间戳位置）、
    `center`（居中布局）等 API，本次严格对齐真源、未引入未定义 API，
    `mode` 仅 `'left'` / `'alternate'` 两种，差异已登记在文档「平台差异」。
  - 子项样式复用容器 style.css（照 lh-breadcrumb-item 先例，无独立样式产物）。
  - 配套：`src/pages/timeline` demo 页 + pages.json 路由 + 首页列表、
    `tests/components/timeline.spec.ts` 12 用例、registry 有序数组登记、
    文档 9 语种（zh-CN 真源 + 8 译本）+ `componentItems` 九语言 labels。
  - **待手动验证**：`pnpm build:styles` 生成 `src/components/lh-timeline/style.css`
    （构建产物，未手写）后，跑 `pnpm vitest run tests/components/timeline.spec.ts`、
    `pnpm verify:wxss`、`pnpm typecheck`。

- c523539: # 新增 Transfer 穿梭框组件

  - 新增 `lh-transfer` 组件：双栏列表 + 勾选移动，`v-model` 绑定左侧（源）键列表，
    `data` 全量数据（`LhTransferItem`：key / label / disabled），`disabled` 整体禁用，
    事件 update:modelValue / change（附带移动方向 left-to-right / right-to-left）。
    每侧面板顶部常驻搜索框（与 plus 一致，不可关闭），面板头部含全选框（半选态由
    indeterminate 承载）与「当前侧数量 / 全量数量」计数。
  - 【移植决策】API 严格对齐 plus 真源（data / modelValue / disabled / sx 四个 props）。
    任务备注里提到的 titles / filterable / props（key/label/disabled 自定义字段名）/
    left-right-default-checked 在 plus 真源（`packages/components/transfer/src/types.ts`
    与 docs）中均不存在，按「plus 没有的不私自新增」原则未新增上述 props；
    搜索框沿用 plus 的常驻形态（无 filterable 开关），面板标题取 share locales 的
    transfer.sourceTitle / targetTitle 键（十语言齐备，本仓无需补键）。
  - 【uni-app 差异】双列列表由 `<ul>` / `<li>` 换成 `<scroll-view scroll-y>` + `<view>`
    （MP 端 view 无可靠溢出滚动，列表样式仍取 share 的 `.lh-transfer-panel__list`）；
    全选框与列表项勾选框不用原生 checkbox（MP 样式不可控），改用本仓 `lh-checkbox`
    （view 自绘 + lh-icon，受控写入）；穿梭按钮是 uni 内置 `<button>`，两端通用；
    键盘导航（roving tabindex + 方向键列表内移动 / 跨面板跳焦 + Enter / Space 勾选 +
    Escape 重置）仅 H5，处理函数体由条件编译裁剪、函数本身双端存在，MP 包内无死代码。
  - 配套：`src/pages/transfer` demo 页（基础用法 / 过滤（搜索）/ 禁用 / 空数据，
    未含「自定义渲染」——plus 真源无任何插槽与渲染函数，不在本端补）+ pages.json 路由 +
    首页列表（demo-pages 守卫三向对齐）、`tests/components/transfer.spec.ts`
    （14 例：双面板分区与计数、行点击勾选、勾选框 click.stop 单次切换、禁用项与
    全选跳过、半选态、搜索过滤与空态、双向穿梭与勾选集合清空、按钮禁用态、
    整体禁用、空数据、roving tabindex、键盘导航、禁用态键盘失效）、
    文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」：双列表 scroll-view、
    按钮穿梭全端可用、键盘导航仅 H5、勾选框自绘）+ `componentItems` 九语言 labels。

- c523539: # 新增 Tree 树形控件

  - 新增 `lh-tree` 组件：树形数据的展示与交互，propsdata、show-checkbox、multiple、
    expand-on-click-node、default/受控 expanded-keys、selected-keys、checked-keys、
    check-strictly、lazy + load、disabled、sx，事件 update:expandedKeys /
    update:selectedKeys / update:checkedKeys / select / check / expand / nodeLoad，
    node / empty 具名插槽（node 插槽接收 `{ node, level, expanded, selected }`）。
    特性范围与 plus 真源 `packages/components/tree/` 严格对齐，不私自新增
    （plus 无 filter / props 字段别名配置，本仓同样不提供）。
  - 展开收起、复选框级联（全选回溯祖先、部分选中半选、跳过禁用子树）、懒加载不可变合并、
    扁平化与键盘焦点移动全部消费 `@lh-ui/share` core 纯函数
    （flattenTree / toggleCheckKeys / getNodeCheckState / mergeLoadedChildren /
    isNodeLoadable / moveTreeFocus / getTreeClassNames / getTreeNodeClassNames），零拷贝；
    空态文案走 share locales 的 `tree.empty` 键，九语言齐备，本仓无需补键。
  - 【uni-app 差异·虚拟化（本仓独有）】大数据量（成百上千节点）场景新增 `virtual` /
    `virtualHeight` 两个 uni-app 独有 props：开启后节点列表由 `scroll-view` 承载，
    按固定行高 34px（对齐 `--lh-tree-node-height` 默认值）开窗渲染（可见区 + 上下缓冲 4 行），
    等高骨架 + padding-top 偏移保持滚动位置一致；键盘导航把焦点节点滚出可视区时还会
    锚定 scroll-top。要求节点内容单行不换行（share scss 的 `.lh-tree-node__label` 已强制
    nowrap + 省略号）。
  - 【uni-app 差异·键盘导航仅 H5】APG tree 模式键盘导航（↑/↓ 项间移动跳过禁用、
    → 展开或进首子、← 收起或回父级、Home/End 首末、Enter/Space 激活，roving tabindex）
    由条件编译守卫，处理函数体双端存在、MP 端裁剪为空体（MP 包无死代码）；
    焦点 DOM 查询限定在组件根内（`data-tree-key`），同页多棵树互不串扰。
  - 【uni-app 差异·结构】plus 的 `<div>` / `<span>` 全部换成 `<view>` / `<text>`；
    层级缩进行内样式统一用物理 `padding-left`（与仓内「MP 端固定 LTR」既有决策一致，
    不走 WXSS 支持不稳的逻辑属性）；展开箭头为字符 `▸` 承载在 `view` 上
    （旋转 / 懒加载旋转由 CSS 变换承载），不依赖图标字体。
  - 配套：`src/pages/tree` demo 页（基础 / 复选级联 / checkStrictly / 懒加载 /
    受控选中勾选 / 禁用 / node 插槽 / 虚拟化 / 空数据）+ pages.json 路由 +
    首页列表（demo-pages 守卫三向对齐）、`tests/components/tree.spec.ts`
    （共 18 例：渲染与层级缩进、展开收起与事件、选中 / 多选、级联与半选、checkStrictly、
    懒加载 resolve / reject、空态与插槽、aria 契约、roving tabindex、键盘导航、
    虚拟化开窗与滚动跟随、受控键值）、文档 9 语种（zh-CN 真源 + 8 译本，
    含「平台差异」一节）+ `componentItems` 九语言 labels。

- c523539: # 新增 TreeSelect 树形选择器组件

  - 新增 `lh-tree-select` 组件：select 触发器 + 树面板，`v-model` 绑定值
    （单选 `string` / 多选 `string[]`），`data` 树数据（`LhTreeNode`：key / label /
    children / disabled / isLeaf），`multiple` 多选（显示勾选框、父子级联），
    `disabled` / `placeholder` / `customClass` / `themeVars` / `sx`，
    事件 update:modelValue / change。单选点节点即选中并关闭面板（非叶节点同时展开，
    expandOnClickNode 语义与 plus 一致）；多选点节点只展开，勾选走勾选框。
  - 【移植决策】share core 没有 tree-select 模块，本端按 plus 的实现形态做胶水组合：
    面板内嵌本仓 `lh-tree`（同波交付），树的展开 / 选中 / 勾选级联全部由 lh-tree 消费
    `core/tree` 纯函数（flattenTree / toggleCheckKeys / getNodeCheckState 等），
    本组件零拷贝、不私自新增 plus 没有的能力；`teleported` prop（控制挂 body）
    在小程序无对应语义，未移植。
  - 【uni-app 差异】弹层走 `lh-root-portal` + useLhPopper 两帧异步度量
    （先隐藏渲染量尺寸 → computePosition 定位 → 显示，防闪烁）；
    树面板包一层 `scroll-view`（MP 的 view 无可靠溢出滚动，最大高度与 share 的
    320px 对齐）；键盘导航 / 文档级 Escape 不启用（MP 无键盘事件），点击页内透明遮罩关闭；
    多选勾选态由 v-model 受控驱动（plus 未把 checked-keys 传给内嵌树，预设值不会回显到
    勾选框，本端修正该回显缺口，API 不变）。
  - 配套：`src/pages/tree-select` demo 页（基础 / 多选级联 / 预设值回显 / 禁用 /
    自定义占位符 / 空数据）+ pages.json 路由 + 首页列表（demo-pages 守卫三向对齐）、
    `tests/components/tree-select.spec.ts`（11 例：渲染与开合、箭头展开与节点选中、
    非叶节点选中关闭、预设值回显、多选级联勾选 / 取消、禁用节点跳过、整体禁用、
    遮罩关闭、空数据文案、自定义占位符）、文档 9 语种（zh-CN 真源 + 8 译本，
    含「平台差异」与「与 Vue3 版的差异」：core 无 tree-select 模块、本端为
    tree + select 胶水组合）+ `componentItems` 九语言 labels。

- c8b9a85: # 首版：P0 十二组件 + message / loading 命令式服务（H5 + 微信小程序）

  lh-ui 家族 web 血脉的 uni-app UI 层首版。组件逻辑全部来自 `@lh-ui/share` 的纯函数，
  本库只写响应式胶水、SFC 模板与命令式服务；**不含任何 core / 样式 / 文案副本**。

  ## 组件（easycom 按需引入）

  config-provider / button / icon / input / select / checkbox / checkbox-group /
  radio / radio-group / switch / tag / form / form-item / dialog / tooltip /
  root-portal（弹层挂载内部组件）。

  - easycom 规则（npm 安装后）：

    ```json
    "easycom": {
      "autoscan": false,
      "custom": { "^lh-(.*)": "@lh-ui/uniapp/src/components/lh-$1/lh-$1.vue" }
    }
    ```

    配置后模板里直接写 `<lh-button>` 即可，无需 import 与注册。

  - 不使用 easycom 时可全量注册：`app.use(lhUiUniapp)`（`import lhUiUniapp from '@lh-ui/uniapp'`）。
  - 样式：使用方需引入两个 CSS 产物——`@lh-ui/uniapp/src/theme/index.css`（主题变量）
    与 `@lh-ui/uniapp/src/icon/iconfont.css`（图标字体）。**使用方零 sass 依赖**：
    组件样式已在构建期净化为自足 CSS（见下「平台适配」）。

  ## 命令式服务（挂载点模式）

  `useLhMessage()` / `useLhLoading()`。小程序无法 JS 创建 DOM（plus 的
  `createApp + mount 到 body` 在 MP 完全不可用），所以采用**页面放挂载点组件 + hook 操作
  模块级单例 store** 的模式：

  ```vue
  <template>
    <lh-config-provider>
      <view><!-- 页面内容 --></view>
      <lh-message />
      <lh-loading />
    </lh-config-provider>
  </template>

  <script setup>
  const { success } = useLhMessage()
  const onTap = () => success('操作成功')
  </script>
  ```

  **未放置挂载点时开发期 `console.error` 明确告警，不静默降级**——避免「调用看似生效、
  实际降级成原生样式」的隐蔽 bug。Notification 首版缺席，用 Message 替代。

  ## 平台适配（与 Vue3 版的 API 差异）
  - 首版平台：**H5 + 微信小程序**。支付宝 / 抖音后续按条件编译逐端验证后加列；
    **nvue / App(nvue) 不做**。
  - **暗色模式**：ConfigProvider 通过 `page.dark` / `.dark` 类切换（小程序无 document），
    不靠 `document.documentElement`。
  - **icon**：小程序不支持 `<svg>` 标签，改为**编译期把 share 的 SVG path 转成 iconfont
    字体（base64 内嵌）**，组件渲染 `<text class="lh-iconfont lh-iconfont--star">`；
    `color` 完整替代 web 端 `currentColor` 语义。
  - **input 占位样式**：MP 不支持 `::placeholder`，走 `placeholder-style` / `placeholder-class` prop。
  - **select / dialog / tooltip 弹层**：`root-portal` 挂载 + adapter 层两帧度量定位
    （measure → 定位 → 显示，防闪烁）；**键盘导航 / focus-trap / lockScroll 仅 H5**，
    MP 端由编译期守卫直接不调用（无死代码）。
  - **单位 px 直出**，不做 px→rpx 转换（与 wot / uview / TDesign 等主流 uni 组件库一致）。
  - **所有 ref 调用须在 `onReady` 之后**（`onLoad` 阶段组件尚未创建完毕）。

  ## 样式产物与 WXSS 门禁
  - 样式唯一源仍是 `@lh-ui/share`；本库**构建期输出自足 CSS 产物**，因为使用方的 uni 工程
    sass 无法解析 `@use '@lh-ui/share/...'` 这类 bare specifier。
  - 净化规则（`scripts/build-styles.mjs`）：`:root` → `page`、`svg {}` → `.lh-iconfont`、
    H5-only 规则（`:hover` / `:focus` / `::placeholder` / `@media (prefers-*)`）用
    uni 条件编译注释包裹、`*` 通配映射成 flex + gap。
  - `pnpm verify:wxss` 是 WXSS 白名单**硬门禁**：禁用通配 / 属性选择器 / `:not()` /
    `:nth-*` / 非 page 标签选择器 / `:hover` / `::placeholder` 等小程序不支持的选择器，
    命中即报错，保证 MP 端编译不会因样式失败。

  ## 最低版本要求
  - 微信基础库 **≥ 2.25.2**（root-portal）；低版本降级为页内 fixed 兜底。
  - `@lh-ui/share` `^0.3.0`；uni-app Vue3 项目（`@dcloudio/uni-app` 3.x）。

- c8b9a85: 命名规范整改：本仓第一方符号补齐 LH 前缀（家族 D20，对齐 plus 金标准）

  与 `sync-share-lh-prefix.md` 是两件事：那份跟随 share 仓改名做消费侧同步；
  本份整改**本仓自有符号**。包名维持 `@lh-ui/uniapp` 不变——npm 包名不允许点号，
  反域名 `top.lhgb` 只落 `homepage` / `author` 等元信息与原生端包名（总纲 D20）。

  **公开 API**

  - 全部改名都在仓内模块（`src/adapter/`、`src/message/`、`src/loading/` 等），不进公共入口
    `src/index.ts`，**外部无感**；公共入口导出的组件、`useLhMessage` / `useLhLoading`、
    `lhlocale` / `zhCN` / `enUS` 等签名不变。

  **模块内部改名（约 30 个导出）**

  - 平台适配 `src/adapter/platform.ts`：`isH5` / `isMpWeixin` → `LH_IS_H5` / `LH_IS_MP_WEIXIN`；
    `getWindowInfo` → `getLhWindowInfo`、`getLibVersion` → `getLhLibVersion`、
    `compareVersion` → `compareLhVersion`、`ROOT_PORTAL_MIN_VERSION` → `LH_ROOT_PORTAL_MIN_VERSION`、
    `supportsRootPortal` → `supportsLhRootPortal`。
  - 节点度量 `src/adapter/getRect.ts`：`getRect` → `getLhRect`、`getSingleRect` → `getSingleLhRect`、
    `GetRectOptions` → `LhGetRectOptions`。
  - 弹层定位 `src/adapter/popper.ts`：`usePopper` → `useLhPopper`（与 plus 同名）、
    `UsePopperOptions` → `UseLhPopperOptions`、`UsePopperReturn` → `UseLhPopperReturn`。
  - 主题上下文 `src/config-provider/types.ts`：`CONFIG_PROVIDER_KEY` → `LH_CONFIG_PROVIDER_KEY`
    （与 plus / vue2 同名）。
  - message store 全套 → `lhMessageConfig` / `lhMessageRecords` / `setLhMessageConfig` /
    `openLhMessage` / `closeLhMessage` / `closeAllLhMessages` / `setLhMessageMounted`。
  - loading store 全套 → `LhLoadingInstance` / `lhLoadingInstances` / `showLhLoading` /
    `closeLhLoading` / `closeAllLhLoading` / `getLhLoadingClass` / `setLhLoadingMounted`。
  - 杂项：`useHasClickListener` → `useLhHasClickListener`（lh-button 胶水）；
    `useDarkTheme` → `useLhDarkTheme`（演示工程脚手架，发包已排除）。

  **工具链**

  - 新增 `scripts/gen-dev-tsconfig.mjs`：`pnpm typecheck` 先生成派生 `tsconfig.dev.json`，
    把 `@lh-ui/share/*` 映射到同级 `lh-ui-share` 源码。此前 vue-tsc 不吃 vite alias，
    只能解析 `node_modules` 里的 npm 已发产物，share 改名未发版时会误报「share 没有这个导出」。
    兄弟仓不存在时（CI 单仓 clone）不追加映射，回退 npm 包类型。新增 `pnpm typecheck:npm`
    保留纯 npm 解析路径用于校验发包态；根 `tsconfig.json` 与构建链逐字节不动。

  **规范条文**：见 `AGENTS.md`「命名规范（top.lhgb / LH 前缀）」小节；豁免不加前缀的是
  框架契约（`createApp` / `install`）、share 与第三方符号、以及 share 的同名透传再导出
  （`zhCN` / `enUS` / `lhlocale`）。

- c523539: # 新增 Upload 上传组件

  - 新增 `lh-upload` 组件：文件选择 + 上传，选择校验（accept / maxSize 默认 5MB /
    maxCount）与文件项状态机（ready → uploading → success / fail）全部消费
    share core 纯函数，上传本身不内置 HTTP 客户端，`request` prop 由使用方持有；
    事件 change / success / error（附失败文件与原因）/ remove（uid）；文件列表
    含进度条（role="progressbar"）、失败原因、移除按钮（aria-label 带文件名）。
  - 【移植决策】API 严格对齐 plus 真源（multiple / drag / disabled / accept /
    maxSize / maxCount / request / sx），plus 没有的 action / headers / fileList /
    before-upload 等不新增，上传地址等配置经 request 函数由使用方持有；另按本仓
    惯例增加 `customClass`（样式隔离穿透）。
  - 【uni-app 差异】选择走 adapter 的 `chooseLhFiles`（chooseMedia / chooseImage /
    chooseVideo 原生 API，小程序无 `<input type="file">`），产物是临时文件句柄
    `LhUniFile`（path / name / size / type），不是 DOM File；`request` 收
    `LhUniFile` 而非 File，配套 `createLhUploadRequest(action, config)` 生成
    request（小程序走 uni.uploadFile、H5 走 XHR + FormData，两端 multipart 语义
    对齐）；accept 只能映射媒体类型（image/* → 图片选择，video/* → 视频选择，
    混合或不限 → chooseMedia 混合模式），扩展名规则无法传入原生选择面板，
    由选择后的 share `isFileRejected` 兜底校验；chooseMedia 有存在性守卫
    （微信基础库 2.10+，不可用回退 chooseImage / chooseVideo）；拖拽上传与
    键盘激活（Enter / Space）仅 H5（条件编译裁剪，MP 包内无死代码）；用户取消
    （errMsg 含 cancel）静默，不写错误提示也不触发 error 事件；文档已登记
    「uploadFile 目标域名需在微信后台服务器域名登记」。
  - 配套：`src/pages/upload` demo 页（基础用法 / 多选与数量大小限制 / accept 类型
    限制 / 视频上传 / 拖拽上传仅 H5 / 仅选择不上传 / 禁用）+ pages.json 路由 +
    首页列表（demo-pages 守卫三向对齐）、`tests/components/upload.spec.ts`
    （19 例：默认提示与按钮语义、drag 提示、触发区默认插槽、customClass / sx、
    chooseImage 选择与文件项渲染、multiple 时 count 参数、视频 accept 走
    chooseVideo、chooseMedia 优先与 mediaType 映射、maxSize 超限、maxCount 超限、
    扩展名规则兜底拒绝、取消选择静默、request 上传中进度条 → 成功、失败原因与
    error 事件、移除文件、禁用拦截点击与键盘、Enter 键盘激活、dragover 类名
    切换、H5 拖放落下走统一流程）、
    文档 9 语种（zh-CN 真源 + 8 译本，含「平台差异」：选择走原生 API、accept
    仅映射媒体类型、request 收 LhUniFile、拖拽与键盘仅 H5、取消静默、域名登记）+
    `componentItems` 九语言 labels。

### Patch Changes

- c523539: date-picker 单测时间炸弹修复：`moves the grid focus with arrow keys` 等用例依赖系统当前日期（注释写死「今天 = 2026-11-03」），真实日期跨日后断言自动失效（今日 11-04 复现 1 处失败）。现在所有打开面板的用例如 time-picker.spec 先例统一 `vi.setSystemTime(new Date(2026, 10, 3))` 冻结到基准日，断言不再随真实日期漂移；运行时行为无变化。
- 513b8cb: # @dcloudio alpha 全家桶升级 + 存量收紧（M5.0）

  - 9 个 @dcloudio 运行时包（uni-app / uni-app-harmony / uni-components / uni-h5 /
    uni-mp-weixin / uni-mp-alipay / uni-mp-toutiao / uni-stat / vite-plugin-uni）
    统一从 `3.0.0-alpha-5030120260930001` 升级到 `3.0.0-alpha-5030620261106001`
    （DCloud 2026-11-06 构建，约 5 周差距；全家桶按构建号整组联动）。
  - 升级后全量回归（AI 代跑用户授权）：**758 单测全过**（72 文件）+ vue-tsc typecheck
    零错误 + eslint 零告警 + build:assets 65 组件产物 + verify:wxss 69 文件零违规。
    无破坏性变更。
  - devDependencies 级升级，发包产物只含 src（零运行时依赖变更），消费者无感知。
  - 收紧：manifest.json 清除 uni 脚手架残留的 app-plus / quickapp 段（D-7 不做 App
    原生）、package.json 移除 dev:app 脚本、AGENTS.md share 版本 `^0.3.0` → `^0.5.0`
    同步、鸿蒙依赖与 LhImageViewer 不交付决策入计划文档（§二十 D-12）。

- 390ecb3: # dev 端口消解冲突 + 依赖声明去重

  家族一键 dev 预览（根级 `scripts/dev-all.mjs`）实跑前，先消解跨仓端口冲突：

  - 文档站 `docs:dev` 端口 5179 → **5187**（让开 react 文档站的 5179）
  - dev:h5 沙箱在 `vite.config.ts` 显式固定 **5176**（原先走默认口，与 plus 沙箱的 5173 撞同段）
  - `package.json` 删除 devDependencies 中重复的 `@lh-ui/share` 声明（保留 dependencies，
    与 plus / vue2 / react 三仓的依赖声明口径一致）

  端口让开后各仓可同时 `dev`，互不抢占；依赖去重需重新 `pnpm install` 更新 lockfile。

- c523539: Dialog 卸载守卫：`close()` 的 300ms 退场定时器（MP 端 transitionend 不可靠的 setTimeout 替代）此前未随组件卸载清理——组件在关闭动画期间被销毁后，定时器回调仍会向父组件发射 `update:modelValue` / `close`。现在 `onBeforeUnmount` 清理定时器并置卸载标记，回调内双层守卫；同时新增 locale 使用键门禁用例（本仓 `t()` / `tm()` 字面量键 ⊆ share zh-CN 叶子键，防漏键回退中文；经 `createRequire` 加载兄弟仓脚本绕开 vite 模块图拦截）。
- 4acb2ec: 文档站页脚接入家族统一备案/版权方案（机制见家族 docs/备案资源同步方案.md）：

  - 页脚新增备案行（中文界面展示「版权 | 宁ICP备2024006574号 | [公安图标]苏公网安备32040002010537」，非中文仅版权），数据由工作区根 `scripts/sync-beian.mjs` 从 `lh-feng-mo-workspace` 真源同步到 `docs/.beian/beian.json`，结束年份动态取当前年。
  - 站点差异化入口 `docs/.beian/beian.local.json`（深合并，未覆盖项继续随真源）。本站此前无页脚，本次一并补上。

- 4acb2ec: 文档站搜索结果图标（favicon）与社交分享图补齐（家族统一整改，机制见家族 docs/SEO提交与曝光指南.md「搜索结果图标」一节）：

  - 品牌图标统一为家族 logo（靛蓝印章 + lh 字标，源 lh-ui-plus/docs/public/logo.svg），栅格化产物（favicon.ico 16/32/48、apple-touch-icon 180、og.png 512）分发到本站静态目录。
  - head 补齐 icon 声明：SVG 主链接 + ICO fallback（供 Bing/Google 等搜索引擎与老浏览器）+ apple-touch-icon；社交卡片补 og:image / twitter:image。

- 4acb2ec: 文档站语言切换体验改进：

  - 切换语言由整页 `<a>` 跳转（push）改为拦截后 `location.replace()`：语言切换被视为「同一页换语言」而非新页面，浏览器回退不再逐语言回退堆积历史条目，back 直达切换前页面。新增 `docs/.vitepress/theme/index.ts`（extends DefaultTheme，enhanceApp 仅挂拦截器）承载该行为；拦截器限定在导航栏语言切换菜单 `.VPNavBarTranslations` / `.VPNavScreenTranslations` 内的同源链接，修饰键（ctrl/meta/shift/alt）与 `target="_blank"` 不拦截，保留原行为。
  - `buildLocales()` 加内容门禁：目标语言内容目录 `docs/<locale>/` 尚不存在时跳过该语言（切换器不展示空内容语言，避免点到无翻译的语言），目录出现后守卫自动失效，无需手工撤销。

- c523539: 文档站换用家族新品牌 logo（AIGC 新标，母版存 docs/部署/favicon-src/masters/，机制见家族 docs/SEO提交与曝光指南.md「搜索结果图标」一节）：

  - 旧品牌标（靛蓝印章 + lh 字标 SVG）废止，改用新品牌 logo 的 PNG 栅格体系：logo.png（浅底主标，真透明）/ logo-dark.png（暗底主标，浅色字标透明）/ logo-banner.png（首页横幅）/ favicon.ico 16/32/48 / apple-touch-icon 180 / og.png 512。
  - 导航栏新增品牌 logo 展示（明暗双图自动切换）；favicon head 声明改指 logo.png；og:image / apple-touch-icon 换用新品牌深色方版。
  - 首页 hero 区新增家族统一横幅。
  - empty 组件文档 demo 的占位图随品牌资产迁移（logo.svg → logo.png）。

- 4acb2ec: 文档站 SEO 增强：补齐此前完全缺失的 head SEO 与 sitemap（家族统一整改，机制见家族 docs/SEO提交与曝光指南.md）：

  - `docs/.env.production` 新增 `DOCS_HOSTNAME=https://www.lhgb.top`（sitemap / og:url 用）。
  - head 补齐中文 description / keywords、Open Graph、Twitter 卡片与 JSON-LD 结构化数据。
  - 新增 `sitemap` 配置（产物输出 sitemap.xml）；robots.txt 由批量构建统一生成注入。
  - 首页 `<title>` 描述化为「lh-ui-uniapp · uni-app 跨端国风组件库」（SEO 用），导航栏品牌标走 `themeConfig.siteTitle` 短名，视觉不变。

- 513b8cb: 文档站统一「主题切换 + 语言切换」工程：
  - 新增国风预设色板切换器（青花瓷/松花绿/朱砂/水墨/藤黄）：nav-bar-content-after /
    nav-screen-content-after 插槽挂载，机制对齐 plus 文档站（share
    LH_THEME_PRESETS + buildPresetStyleText 写 `<style id="lh-preset-theme">`，
    localStorage 键 lh-docs-preset，config head 防闪烁脚本）；
  - theme/index.ts 由「仅 enhanceApp」升级为 Layout 插槽注入，保留语言菜单
    历史栈补丁；
  - style.css 补 `--vp-c-brand*` → `--lh-*` 映射，切换预设时站点外壳整体换色；
  - 收口九语言：locale themeConfig 补 nav（指南/组件），vite alias 加
    createLocalShareAliases 守卫；
  - 修复切换器语言判断：page.lang 恒 undefined（PageData 无此字段），改用
    useData().lang（按路由解析 locale lang），外语页切换器标题与预设名
    不再固定显示中文。
- 18b993b: # 拆除 adapter/locale.ts 的文案过渡副本

  share 十语言包已补齐 `dialog.confirm/cancel/ariaLabel`、`input.clear`、`select.clear/filter/empty`、`cascader.filter`，`adapter/locale.ts` 里用 `add()` 注入的 zh-CN/en-US 副本随之删除——本库不再持有文案副本（红线）。此前切到英文后对话框按钮仍显示「确定/取消」的根因已在 share 侧修复；本地开发经 alias 即时生效。

- 18b993b: # C2 批次验证修复（组件 bug + 测试基建）

  > 本批次为 M4.6/M4.7 三十件补齐后的验证修复：单测 59 文件 626 用例全过、verify:wxss 55 产物零违规、typecheck / lint 零错误（2026-11-03，用户授权 AI 代跑）。

  **组件真 bug（7 项）**
  - **dialog**：MP 端 `handleEsc` 悬空引用——函数声明整体在 `#ifdef H5` 块内、返回对象无条件引用，MP setup 执行即 ReferenceError；改为「函数体双端存在、仅语句裁剪」范式（同 popover / dropdown / drawer）。
  - **date-picker**：面板永远渲染年份视图——logic 未返回 `viewMode` 且 SFC 解构缺失，模板取值恒 undefined；补齐两处。
  - **date-picker / cascader / time-picker**：遮罩点击关闭后被根节点 `@click="toggleOpen"` 冒泡重新打开（面板打开状态下点遮罩无效）；遮罩改 `@click.stop`。
  - **notification**：share 分组函数为契约完整性保留全部 4 个方位空位，模板未过滤空组导致渲染 4 个空 region 容器；胶水层过滤空组。
  - **sub-menu**：飞出方位判定死代码——`childDepth > 0` 恒真（childDepth = 父 depth + 1），横向根子菜单错误走 right-start；改为判父级 depth（与 plus 同口径）。另 Enter 展开后同步查询焦点目标，面板 v-if 尚未渲染致焦点落空，改 nextTick 后查询。
  - **transfer**：模板引用 `checkedKeys` 但 logic 未返回、SFC 未解构（渲染即 TypeError）；两处补齐。
  - **menu**：ASI 陷阱——`event.preventDefault()` 下一行紧跟圆括号表达式，无分号风格下被解析为链式调用，Home / End 键盘导航运行时崩溃（undefined is not callable）；提取 target 变量。

  **脚本与类型（4 项）**
  - **vitest.config**：条件编译预处理器的平台解析未剥注释尾（`<!-- #ifdef H5 -->` 的 `-->` 被吃进平台名），`'H5 -->'` 永不命中导致模板 ifdef 分支被反转删除；补 `-->` / `*/` 剥离。
  - **build-styles**：补 block 轴逻辑属性降级映射（`margin-block-*` / `padding-block-*` 起止边与轴简写），calendar / menu 的 share scss 使用后 build:styles 抛错。
  - **upload**：chooseImage 调用补存在性守卫（明确报错不静默）；`Function` 宽类型改显式调用契约 `LhChooseFn`。
  - 全仓 aria 值域收窄：`aria-haspopup` 收窄到 Vue 字面量联合、slider `aria-disabled` 改布尔、tree `checkedAria` 收窄字面量、calendar 私有接口上移导出、timeline token 类型 `object[]` → `symbol[]`。

  **测试时序经验（沉淀给后续波次）**
  - 受控组件（date-picker / cascader / time-picker / transfer）的清除 / 穿梭断言前需 `setProps` 回写。
  - VTU `trigger('scroll')` 创建的 UIEvent `detail` 只读恒 0，uni 载荷事件须 CustomEvent 直派（pagination jumper / tree 虚拟滚动同款）。
  - 程序化 focus 断言需 `attachTo: document.body`；jsdom 对 tabindex 翻回 -1 的已聚焦元素会强制 blur（真实浏览器不会），此类断言用 focus 间谍。
  - 父子注册类组件（breadcrumb / timeline / steps）的末项判定收敛跨两拍，断言前 `await nextTick()` × 2。

- c8b9a85: 修复 lh-dialog 的 width 属性完全不生效

  模板用 `:style="dialogContentStyle"` 给对话框本体设置宽度，但 SFC 解构 `useLhDialog` 返回值时漏取了 `dialogContentStyle`，渲染期访问未定义属性（Vue warn），用户传入的 `width` 被丢弃。补上解构，并新增 width 生效 / fullscreen 优先两条回归用例。

  同时补全 demo：居中弹层区文案写「点击遮罩不会关闭」但未传 `:close-on-click-modal="false"`，与默认行为相反；新增「自定义宽度」区覆盖 width 属性。

- 4acb2ec: 修复文档站 locale 内容门禁路径错误：`buildLocales()` 的检查 `resolve(__dirname, l.key)` 漏了「..」，永远解析到不存在的 `docs/.vitepress/<key>`，导致除 root 外所有 locale 被静默过滤——locale 页丢失 nav/sidebar/lang/lastUpdated 等 themeConfig，`<html lang>` 回退中文。修正为 `resolve(__dirname, '..', l.key)`。
- c8b9a85: # 修复 CheckboxGroup / RadioGroup 外部改 modelValue 不传导给子项（全选/反选、重置失效）

  ## 问题

  `<lh-checkbox-group v-model="list">` 与 `<lh-radio-group v-model="value">` 存在**单向通路**：

  - 子项点击 → 更新内部数组 → `emit('update:modelValue')` → 父组件更新：**正常**；
  - 父组件整体改 `modelValue`（全选赋值、反选清空、上一步/下一步重置）→ 子项勾选态：**不更新**。

  实测 Checkbox demo 的「全选与反选」区：点「全选」后全选框自己选中，但「一、二、三」纹丝不动，再点也只切换全选框自身。

  根因是 group 胶水把 props **存成了初始快照**：

  ```ts
  const values = ref(props.modelValue ?? []) // 只取初始值，后续 props 变化不同步
  ```

  provide 给子项的是这个内部 ref，子项的 `isChecked` 读的是 `group.values.value`，所以外部怎么改都传不进去。RadioGroup 的 `modelValue` 是同一个毛病。

  顺带发现 `disabled` / `size` / `name` 也被存成快照 `ref(...)`——而 `types.ts` 的 `LhCheckboxGroupContext` 注释明确写着「红线 #6：provide 的是 computed ref 本体，禁止 props 快照（动态禁用/改尺寸需传导）」，实现与设计意图相悖，动态改 group 的 `disabled` / `size` 同样不生效。

  ## 修复
  - `values` / `modelValue` 保留为可写 ref（`toggle` / `onChange` 要改它），补 `watch(() => props.modelValue)` 同步外部变更。`toggle` 内部先改 ref 再 `emit`，父组件 v-model 回写的是同一份数组/同一原始值，watch 触发时为同值赋值，不引发额外渲染，无环。
  - `disabled` / `name` / `size` 改为 `computed` 直接引用 props，对齐红线 #6 的设计意图。

  ## 验证
  - `pnpm vitest run`：15 文件 97 用例全过（新增 2 条回归用例，覆盖「外部整体赋值 → 子项同步」的全选 / 反选 / 重置场景）
  - 浏览器回归（H5 dev）：
    - Checkbox「全选与反选」：全选 → 一二三全选；再点 → 全部取消；只选一个 → 全选框进不确定态；不确定态点全选 → 全选（含不确定态过渡全部正确）
    - Radio 单选组：水墨 → 留白 → 丹青来回切换，每次严格互斥、回显同步
    - 禁用项点击无响应（`cursor: not-allowed`），已选禁用保持原选中态

- 513b8cb: 修复 canvas 2d 适配器 H5 分支取错节点的问题：uniapp H5 端 `<canvas id="...">`
  编译为 `UNI-CANVAS` 包装元素（id / 类名落在外层，内层才是真实 canvas），
  `getLhCanvas2d` 的 H5 分支按 id 命中外层后 `getContext` 不存在，直接返回 null，
  导致 qrcode / chart / signature / circle-progress 等画布组件在 H5 端全部空绘
  （MP 端走 SelectorQuery node 查询不受影响）。H5 分支命中非 CANVAS 节点时
  下钻取内层真实画布。浏览器实测：qrcode 页 4 个画布暗模块数 14968 / 5350 /
  21404 / 14725，二维码真实渲染。
- c8b9a85: # 修复 loading 图标旋转动画不生效（并清理图标类名重复）

  ## 问题

  Icon 与 Button 的 loading 图标在 H5 / 小程序端均**不旋转**：`animation` 计算值为 `none`。

  根因是 DOM 结构与样式选择器失配：

  - share 的样式源是 `.lh-icon svg { display: block }` / `.lh-icon--loading svg { animation: lh-icon-spin … }`（后代选择器，svg 是 `.lh-icon` 的内层节点）；
  - 经 `scripts/build-styles.mjs` 净化后变成 `.lh-icon .lh-iconfont` / `.lh-icon--loading .lh-iconfont`（仍然是后代选择器）；
  - 但本仓的 lh-icon 渲染成**单元素** `<text class="lh-icon lh-iconfont …">`，所有类名同处一个元素，后代选择器永不匹配，spin 动画也就从未生效过。

  Button 无独立 spinner 元素，loading 图标直接复用 lh-icon，所以按钮加载态也跟着不转。

  ## 修复

  lh-icon 改为**双层 `<text>`**，对齐 share 的原始设计契约（plus 仓的 `<span class="lh-icon"><svg>` 同构）：

  - 外层 `.lh-icon` + `.lh-icon--<name>` + `customClass` + 组件主题样式（`componentStyle`）；
  - 内层 `.lh-iconfont` + `.lh-iconfont--<name>` + `fontSize` / `color`（`iconStyle`），仅当图标存在时渲染；
  - 无图标时插槽兜底渲染在外层内。

  这样净化后的后代选择器全部正确匹配，且不产生特异性副作用。顺带清除了根节点类名重复（模板静态类与动态类数组合并导致的 `lh-icon lh-icon` / `lh-iconfont lh-iconfont` / `lh-icon--loading lh-icon--loading`），类名改由 `logic.ts` 单一输出。

  ## 验证
  - `pnpm vitest run`：15 文件 95 用例全过（icon / button 单测同步改为查内层 `.lh-iconfont`）
  - `pnpm lint`：无报错
  - 浏览器回归（H5 dev）：Icon 页 52 个图标全部双层渲染、零重复类名，3 个 loading 图标 `animation: lh-icon-spin 1s infinite`；Button 页「加载中」按钮图标同样转起，图标 16×16、与文字间距 4px 不变
  - `pnpm build:mp-weixin`：构建通过（双层 `<text>` 在小程序端可编译）

- c8b9a85: # 修复 readonly 输入框可被编辑（uni-app 平台缺口补丁）

  ## 问题

  `<lh-input readonly>` 在 H5 与小程序端**均可正常输入并改掉 modelValue**，只读语义完全失效。

  根因是 uni-app 平台缺口：

  - uni 的 `input` / `textarea` 组件**不支持 readonly 属性**。H5 端 `uni-input` 只在 `disabled` 分支内部给原生 `<input>` 绑 `readonly`（条件 `props.disabled && fixDisabledColor`），组件本身不接收外部 readonly——外层传的 `:readonly` 落到根容器 `uni-view` 上，对内层输入框无效；
  - 微信小程序原生 `input` 组件同样只有 `disabled`、没有 `readonly`；
  - share 的样式源也没有任何 `.lh-input--readonly` 规则，CSS 层无拦截。

  对照：plus 仓 web 端在 `<input>` / `<textarea>` 上直接绑 `:readonly="props.readonly"`（`index.vue:29 / :75`），靠原生属性在 DOM 层禁止输入，uniapp 仓此前两个元素都漏绑了这一行，且平台也不支持。

  ## 修复

  uni-app 端无法复用 web 的 DOM 级拦截，改用**逻辑层拦截 + 模板对齐**双管：

  - `logic.ts` 的 `handleInput` / `handleBlur` 开头 `if (props.readonly) return`：拦截 uni 输入事件，不更新 `modelValue`、不触发 `input` / `blur`，保住「可聚焦、可选中复制、参与表单提交，但值不可改」的只读语义；
  - `lh-input.vue` 的 `<input>` / `<textarea>` 补绑 `:readonly="props.readonly"`：与 plus 契约对齐，平台将来支持时自动在 DOM 层生效；
  - `types.ts` 的 `readonly` prop 补注释，登记平台局限与「瞬态字符下次渲染回弹」的行为说明。

  ## 已知局限（非本次能修）

  用户在只读框里敲入的字符会**瞬态留在原生框里**，直到下一次渲染被受控的 `value` 回弹——这是 uni-app input 组件不支持 readonly 的直接后果。彻底修到「完全敲不进去」需要把 readonly 降级为 disabled（微信小程序生态通用做法），但那会改变只读框的视觉与表单提交语义，且 `.lh-input--readonly` 的区分样式在 share 仓（本仓不可改），故登记为平台局限，未强行降级。

  ## 验证
  - `pnpm vitest run`：15 文件 95 用例全过
  - `pnpm lint`：无报错
  - 浏览器回归（H5 dev）：基础框输入回显正常（`水墨江南`）；只读框敲入字符后 `modelValue` 不变（拦截生效）；禁用框 `disabled=true`、`cursor: not-allowed`；字数统计超 20 字被 `maxlength` 硬截断并显示 `20/20`；清除按钮点击后值清空、计数回 `0/20`、按钮按条件消失

- 4acb2ec: 修复文档站 fr 首页 frontmatter：一处 `details` 明文标量含「冒号+空格」（`pages.json : écrivez`），YAML 解析失败；给值加上双引号。
- 513b8cb: 文档站统一铺设「语言切换存在性回退」家族机制（本仓译本完整，为纯 no-op）：
  - config 构建期 locale 页面清单（生成 locale-pages.ts，gitignore），
    主题语言菜单拦截器据此把缺译本的目标回退到该语言首页；侧栏 / nav 条目
    缺译本时隐藏。本仓九语言译本完整，门禁不改变现有行为，仅为家族机制
    一致与未来单语新增组件时自动兜底。
- 18b993b: # 滚动锁引用计数：dialog 等 H5 弹层

  `adapter/lock-scroll.ts` 的 `lockLhBodyScroll` 原为自实现的单层锁（restore 直接把 overflow / paddingRight 写回空串）。改为复用 share 新模块 `lockScrollTarget` / `unlockScrollTarget` 的引用计数——与 plus / vue2 / react 的弹层族共用同一把 body 锁，多弹层叠加时先关者不提前解锁、后关者不按过期快照锁死。滚动条宽度补偿只在首个锁（计数 0→1）写入、归零时清除，避免多弹层重复补偿错位。

- c8b9a85: 修复 lh-select 弹层定位串台与点击穿透

  - 弹层 trigger / popper 的 DOM id 原为硬编码 `lh-select-trigger` / `lh-select-popper`，同页多实例时 id 全部重复，`useLhPopper` 的 `querySelector` 永远只命中第一个实例，导致所有弹层都定位到第一个 select 下方。改为按组件实例 uid 生成唯一 id。
  - 弹层恢复 `pointer-events: auto` 的适配样式选择器写成了 `.lh-select__popper`，与模板真实类名 `.lh-select__dropdown` 不匹配，规则是死代码；在 `pointer-events: none` 的 `lh-root-portal` 容器内未恢复，真实点击选项会穿透到页面。选择器改为 `.lh-select__dropdown`。

- 4acb2ec: 修复文档站构建失败：`docs/.vitepress/config.ts` 侧边栏 radio、badge 两个条目的 `labels` 行末多了一个 `}`（`} },`），把条目对象提前闭合导致下一行 `},` 成为悬空括号，esbuild 解析配置即报 `Unexpected "}"`。
- c8b9a85: # 开源化与 GitHub 发包链路接入

  - 新增 Apache License 2.0（LICENSE）
  - `package.json` 补 `repository` / `bugs` 字段（指向家族组织 `lhgb-top`）
  - 新增 `scripts/push-release.mjs`：推 master + `@lh-ui/uniapp@<版本>` tag 到 GitHub，触发 release.yml 自动留档（支持 `--dry-run` 自检）
  - 新增 `scripts/release-notes.mjs`：从 CHANGELOG.md 提取指定版本发行版说明
  - 新增 `.github/workflows/ci.yml`（lint / typecheck / test / verify:wxss / docs:build 全量门禁）
  - 新增 `.github/workflows/release.yml`：tag 触发，从 npm 拉原版 tarball 建 GitHub Release 并同步 Gitee
  - `package.json` 补 `release`（= changeset publish）与 `release:push` 脚本

- 4acb2ec: 优化文档站组件页面的移动端阅读排版与长内容溢出处理。
- c71eeef: # build-styles 支持逻辑属性与 RTL 覆盖块

  share 样式源为支持 RTL 已全面改用逻辑属性（`@lh-ui/share` 的
  `rtl-logical-properties.md` changeset）。WXSS 不识别这些属性，净化管线同步升级：

  - **逻辑属性双发**：`build-styles.mjs` 对每条逻辑声明在其前插入物理兜底声明
    （`margin-inline-start` → `margin-left` 等，含轴简写拆分、逻辑角圆角、
    `text-align: start|end` 值级降级），原逻辑声明用 `#ifdef H5` 夹住。
    MP 端只见物理兜底（固定 LTR）；H5 端逻辑属性覆盖兜底，完整 RTL 镜像
  - **RTL 覆盖块隔离**：含 `[dir='rtl']` 的规则与仅其引用的 `@keyframes *-rtl`
    整体 `#ifdef H5` 包裹（WXSS 无属性选择器，MP 端不产出）
  - 未登记降级映射的新逻辑属性（block 轴等）构建期直接抛错，不被静默吞掉
  - `pnpm verify:wxss` 的属性选择器门禁因此继续通过（RTL 规则已条件编译包裹）

- 513b8cb: share 0.5.0 发版跟进：`@lh-ui/share` 依赖范围 `^0.4.0` → `^0.5.0`（share 0.5.0 含 input labelPosition core、link/text/autocomplete/mentions core、RTL 逻辑属性等新能力；0.x 的 caret 锁 minor，旧范围不覆盖）。回归：typecheck + 全量 758 测试全绿，本地联动走 alias 源码不受影响。
- 130b6cc: 升级 `@lh-ui/share` 至 ^0.6.0——消费 share 0.6.0 新增的 core 子路径（barcode/qrcode/navbar/tabbar/action-sheet/notice-bar/countdown 等），修复 CI 单仓 clone 回退 npm 时的构建失败
- c8b9a85: 文档站部署 base 对齐家族统一约定：`DOCS_BASE` 由 `/uniapp/` 改为 `/lhui/uniapp/`。

  此前本仓是家族中唯一离群的站点（其余七站均为 `/lhui/{库名}/`），且与 `package.json`
  的 `homepage`（`https://www.lhgb.top/lhui/uniapp/`）自相矛盾。修正后与 Nginx 的
  `/lhui/uniapp/` location 及门户导航页的统一前缀约定一致，本站开了 `cleanUrls: true`，
  Nginx 侧的 `try_files` 需含 `$uri.html` 才能服务无后缀 URL（见家族
  `docs/部署/nginx-lhui.conf.md`）。

  注意：现有 `docs/.vitepress/dist/` 仍是旧 base 的产物，部署前需重新 `pnpm docs:build`。
