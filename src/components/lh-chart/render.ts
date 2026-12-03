/**
 * lh-chart canvas 绘制层（标准 Canvas 2D 上下文）
 *
 * 【职责】把 share core 产出的几何体画到 canvas 2d 上下文：坐标轴 / 柱形 /
 * 折线 / 面积 / 扇区 + 入场动画进度（0-1）。只消费标准 Canvas 2D API（ctx
 * 方法 + Path2D），不调任何 uni API——上下文与主题由组件层注入，vitest 用
 * mock ctx 即可断言绘制行为。
 *
 * 【动画口径】bar 从 0 基线生长（锚点分正负值）；line / area 用 setLineDash
 * + lineDashOffset 按 pathLength 描画（area 的面积填充按进度淡入）；pie /
 * donut 按角度扫描。share 几何体的跨端 path 字符串在 canvas 端经 Path2D
 * 直接消费，与 web 端 SVG 同源。
 *
 * 【端内降级】--lh-chart-bar-radius 柱体圆角 v1 不绘制（canvas roundRect
 * 基础库支持度未实测），柱体直角渲染，见 logic.ts 头部登记。
 *
 * 【与 wxapp 仓的关系】绘制算法与 lh-ui-wxapp 的 lh-chart/render.ts 同构
 * （同管线同语义），颜色解析复用本仓 logic.ts 的 resolveCanvasColor。
 */
import { formatChartValue } from '@lh-ui/share/core/chart'
import type {
  LhAreaGeometry,
  LhBarGeometry,
  LhChartLayout,
  LhChartType,
  LhLineGeometry,
  LhPieGeometry,
} from '@lh-ui/share/core/chart'

/** canvas 绘制消费的主题（探针解析后的具体颜色） */
export interface LhChartCanvasTheme {
  /** 6 色系列色板（回退兜底后的具体颜色） */
  palette: string[]
  /** 轴线 / 轴文字颜色 */
  axis: string
  /** 网格线颜色 */
  grid: string
  /** 画布底色（折线数据点描边 / 扇区分隔缝） */
  bg: string
}

/** 绘制选项 */
export interface LhChartDrawOpts {
  /** 探针解析的 token → 颜色映射（几何体 var() token 字符串 → 具体颜色） */
  probeColors: Record<string, string>
  /** 入场动画进度（0-1，1 为完成态） */
  progress: number
}

/** 最小可接受类型：任意 canvas 2d 上下文形态（真实 ctx 与 mock ctx 共用） */
type AnyCtx = Record<string, any>

/** round 2 位小数（path 字符串体积） */
function round(n: number): number {
  return Math.round(n * 100) / 100
}

/** 从 0 基线生长的锚定矩形 path（动画用） */
function anchoredRectPath(
  x: number,
  y: number,
  width: number,
  height: number,
  progress: number,
  growUp: boolean,
): string {
  const h = height * progress
  const top = growUp ? y + height - h : y
  return `M ${round(x)} ${round(top)} h ${round(width)} v ${round(h)} h ${round(-width)} Z`
}

/** 序号 → 回退色板（与 LH_CHART_FALLBACK_COLORS 同源） */
const FALLBACK_PALETTE = ['#2B4C7C', '#5B8C5A', '#C4A35A', '#B23A3A', '#7A6AA8', '#6E96A8']

/**
 * 几何体颜色 → 具体颜色（var() token 字符串按探针映射；自定义色直透）。
 * 自包含实现（与 wxapp render.ts 同构）：逻辑层也导出了同名 resolveCanvasColor，
 * 但本层不能反向 import（logic ↔ render 会成构建循环 chunk，mp-alipay 构建实测
 * 警告），token 解析与回退在此本地收口。
 */
function resolveShapeColor(color: string, probeColors: Record<string, string>): string {
  if (typeof color !== 'string' || !color.startsWith('var(')) return color
  const close = color.indexOf(')')
  const token = color.slice(4, close === -1 ? undefined : close).trim()
  const resolved = probeColors[token]
  if (resolved) return resolved
  const n = Number(token.replace('--lh-chart-series-', ''))
  if (token.startsWith('--lh-chart-series-') && Number.isFinite(n) && n >= 1) {
    return FALLBACK_PALETTE[(n - 1) % FALLBACK_PALETTE.length] ?? FALLBACK_PALETTE[0]
  }
  return color
}

/** 重建主题对象（探针结果 → canvas 消费形态） */
export function buildCanvasTheme(
  probeColors: Record<string, string>,
  fallback: { series: string[]; axis: string; grid: string; bg: string },
): LhChartCanvasTheme {
  return {
    palette: [1, 2, 3, 4, 5, 6].map(
      (i) => probeColors[`--lh-chart-series-${i}`] || fallback.series[i - 1],
    ),
    axis: probeColors['--lh-chart-axis-color'] || fallback.axis,
    grid: probeColors['--lh-chart-grid-color'] || fallback.grid,
    bg: probeColors['--lh-bg-color'] || fallback.bg,
  }
}

/**
 * 绘制完整场景（清屏 + 分发）。组件层每次重绘的唯一入口。
 */
export function drawChartScene(
  ctx: AnyCtx,
  type: LhChartType,
  geom: LhBarGeometry | LhLineGeometry | LhAreaGeometry | LhPieGeometry,
  layout: LhChartLayout,
  labels: string[],
  theme: LhChartCanvasTheme,
  opts: LhChartDrawOpts,
): void {
  const width = layout.width
  const height = layout.height
  ctx.clearRect(0, 0, width, height)
  if (type === 'pie' || type === 'donut') {
    drawPie(ctx, geom as LhPieGeometry, theme, opts)
    return
  }
  drawCartesianAxes(ctx, geom as LhBarGeometry | LhLineGeometry, layout, labels, theme)
  if (type === 'bar') {
    drawBars(ctx, geom as LhBarGeometry, opts)
  } else if (type === 'area') {
    drawAreas(ctx, geom as LhAreaGeometry, theme, opts)
  } else {
    drawLines(ctx, geom as LhLineGeometry, theme, opts)
  }
}

/** 笛卡尔坐标轴：水平网格线 + y 刻度文字 + x 类目标签 */
function drawCartesianAxes(
  ctx: AnyCtx,
  geom: LhBarGeometry | LhLineGeometry,
  layout: LhChartLayout,
  labels: string[],
  theme: LhChartCanvasTheme,
): void {
  const { padding, width, height } = layout
  const plotRight = width - padding.right
  const labelBottom = height - padding.bottom + 6

  // 水平网格线 + y 轴刻度文字（0 刻度用轴色，其余网格色）
  ctx.font = '10px sans-serif'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (const tick of geom.ticks) {
    const isZero = tick.value === 0
    ctx.strokeStyle = isZero ? theme.axis : theme.grid
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padding.left, round(tick.y))
    ctx.lineTo(plotRight, round(tick.y))
    ctx.stroke()
    ctx.fillStyle = theme.axis
    ctx.fillText(formatChartValue(tick.value), padding.left - 6, round(tick.y))
  }

  // x 轴类目标签：超过 6 个类目时按步长抽稀，避免文字相撞
  const count = labels.length
  const labelEvery = count > 6 ? Math.ceil(count / 6) : 1
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = theme.axis
  for (let i = 0; i < count; i += labelEvery) {
    const x = padding.left + geom.stepX * (i + 0.5)
    ctx.fillText(labels[i], round(x), labelBottom)
  }
}

/** 柱形（从 0 基线生长的入场动画；progress=1 时 anchoredRectPath 即完整柱） */
function drawBars(ctx: AnyCtx, geom: LhBarGeometry, opts: LhChartDrawOpts): void {
  for (const item of geom.items) {
    const path = new Path2D(
      anchoredRectPath(item.x, item.y, item.width, item.height, opts.progress, item.value >= 0),
    )
    ctx.fillStyle = resolveShapeColor(item.color, opts.probeColors)
    ctx.fill(path)
  }
}

/** 折线 + 数据点（setLineDash 描画动画） */
function drawLines(
  ctx: AnyCtx,
  geom: LhLineGeometry,
  theme: LhChartCanvasTheme,
  opts: LhChartDrawOpts,
): void {
  for (const item of geom.items) {
    const color = resolveShapeColor(item.color, opts.probeColors)
    const path = new Path2D(item.path)
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = color
    if (opts.progress < 1) {
      // [L, L] 虚线 + 偏移 L*(1-p)：实际描画前 p 段
      ctx.setLineDash([item.pathLength, item.pathLength])
      ctx.lineDashOffset = item.pathLength * (1 - opts.progress)
    }
    ctx.stroke(path)
    if (opts.progress < 1) {
      ctx.setLineDash([])
      ctx.lineDashOffset = 0
    }

    // 数据点：颜色填充 + 底色描边（与扇区分隔缝同色），透明度随进度
    ctx.globalAlpha = Math.max(0, Math.min(1, opts.progress))
    for (const point of item.points) {
      ctx.beginPath()
      ctx.arc(point.x, point.y, 3, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = theme.bg
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
}

/** 面积图：面积填充（按进度淡入）+ 描边折线（描画动画）+ 数据点 */
function drawAreas(
  ctx: AnyCtx,
  geom: LhAreaGeometry,
  theme: LhChartCanvasTheme,
  opts: LhChartDrawOpts,
): void {
  const progress = Math.max(0, Math.min(1, opts.progress))
  for (const item of geom.items) {
    const color = resolveShapeColor(item.color, opts.probeColors)
    // 面积填充：半透明 + 按进度淡入（fill 不受 setLineDash 影响）
    if (item.areaPath) {
      ctx.globalAlpha = 0.25 * progress
      ctx.fillStyle = color
      ctx.fill(new Path2D(item.areaPath))
      ctx.globalAlpha = 1
    }
  }
  // 描边与数据点复用折线管线
  drawLines(ctx, geom, theme, opts)
}

/** 扇区（角度扫描动画；环图按 nonzero 内圆镂空） */
function drawPie(
  ctx: AnyCtx,
  geom: LhPieGeometry,
  theme: LhChartCanvasTheme,
  opts: LhChartDrawOpts,
): void {
  const { centerX, centerY, radius, innerRadius } = geom
  for (const slice of geom.items) {
    const sweep = (slice.endAngle - slice.startAngle) * opts.progress
    const endAngle = slice.startAngle + sweep

    ctx.beginPath()
    if (innerRadius > 0) {
      ctx.moveTo(
        centerX + radius * Math.cos(slice.startAngle),
        centerY + radius * Math.sin(slice.startAngle),
      )
      ctx.arc(centerX, centerY, radius, slice.startAngle, endAngle)
      ctx.lineTo(
        centerX + innerRadius * Math.cos(endAngle),
        centerY + innerRadius * Math.sin(endAngle),
      )
      ctx.arc(centerX, centerY, innerRadius, endAngle, slice.startAngle, true)
      ctx.closePath()
    } else {
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, radius, slice.startAngle, endAngle)
      ctx.closePath()
    }
    ctx.fillStyle = resolveShapeColor(slice.color, opts.probeColors)
    ctx.fill()
    // 扇区分隔缝：底色细描边，相邻同色系扇区可分辨
    ctx.lineWidth = 1.5
    ctx.strokeStyle = theme.bg
    ctx.stroke()
  }
}
