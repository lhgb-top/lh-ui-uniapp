---
'@lh-ui/uniapp': minor
---

# 新增 Chart 统计图组件（uniapp 补齐 plus 全量最后缺口）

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
