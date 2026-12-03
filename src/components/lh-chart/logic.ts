/**
 * lh-chart 组件逻辑胶水（引 share core 纯函数）
 *
 * 【契约】share `core/chart` 是跨端真源：归一化 / nice 刻度 / 几何 / 命中检测 /
 * 格式化全在其 logic.ts。本层只做三件事：① 消费端 props → 视图状态（图例 /
 * 空态 / 类名）；② 组件层布局换算（canvas 逻辑像素 → LhChartLayout）；③
 * canvas 颜色解析（几何体里的 `var(--lh-chart-series-N)` token 字符串经探针
 * 计算样式映射为具体颜色，失败回退同源色板）。
 *
 * 【pie 语义】扇区取首个可视系列的 data，labels 即扇区标签——因此 pie 的
 * 图例项是**扇区**（labels）而非系列，与 bar/line 的系列图例语义区分。
 *
 * 【端内降级】小程序模板不支持 SVG（share chart styles 的 SVG 形态面向 web 端），
 * 本端用 `<canvas type="2d">` + Path2D 消费同一份几何 path 字符串（绘制层在
 * render.ts）；--lh-chart-bar-radius 圆角令牌 v1 不参与 canvas 绘制（canvas
 * roundRect 基础库支持度未实测），柱体直角渲染。
 *
 * 【与 wxapp 仓的关系】视图状态 / 命中换算的纯函数与 lh-ui-wxapp 的
 * lh-chart/logic.ts 同构（同管线同语义，随各端各自实现），几何与格式化真源
 * 仍是 share core，本层不含任何 wx / uni API——平台差异全部在 src/adapter/。
 */
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  formatChartValue,
  getAreaGeometry,
  getBarGeometry,
  getChartClassNames,
  getLineGeometry,
  getPieGeometry,
  getStackedAreaGeometry,
  getStackedBarGeometry,
  hitTestBar,
  hitTestLine,
  hitTestPie,
  isChartEmpty,
  LH_CHART_DONUT_INNER_RATIO,
  LH_CHART_TYPE_CONST,
  normalizeSeries,
  resolveSeriesColor,
} from '@lh-ui/share/core/chart'
import type {
  LhAreaGeometry,
  LhBarItem,
  LhBarGeometry,
  LhChartData,
  LhChartLayout,
  LhChartNormalizedSeries,
  LhChartType,
  LhLineGeometry,
  LhLinePoint,
  LhPieGeometry,
  LhPieSlice,
} from '@lh-ui/share/core/chart'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhEmitFn } from '@/types/emit'
import { getLhCanvas2d, getLhCanvasProbeColors, type LhCanvasHandle } from '@/adapter/canvas'
import { lhlocale } from '@/adapter/locale'
import type { LhChartProps, LhChartResolvedProps } from './types'
import { buildCanvasTheme, drawChartScene } from './render'

/** 默认值（与 plus / wxapp 的口径对齐） */
export const LH_CHART_DEFAULTS: Required<
  Pick<LhChartProps, 'type' | 'height' | 'animated' | 'showLegend' | 'showTooltip' | 'smooth' | 'stack' | 'innerRadius' | 'emptyText'>
> = {
  type: 'line',
  height: 320,
  animated: true,
  showLegend: true,
  showTooltip: true,
  smooth: false,
  stack: false,
  innerRadius: 0,
  emptyText: '',
}

/** canvas 探针解析失败时的回退色板（与 share styles/theme 的 chart 系列令牌同源；改令牌须双向同步） */
export const LH_CHART_FALLBACK_COLORS: {
  series: string[]
  axis: string
  grid: string
  bg: string
} = {
  series: ['#2B4C7C', '#5B8C5A', '#C4A35A', '#B23A3A', '#7A6AA8', '#6E96A8'],
  axis: '#8A8A8A',
  grid: '#EEE9E2',
  bg: '#FAF6F0',
}

/** 图例项视图形态 */
export interface LhChartLegendItem {
  /** 图例语义索引：bar/line 为系列序号，pie 为扇区（label）序号 */
  index: number
  /** 名称：系列名（bar/line）或类目标签（pie） */
  name: string
  /** 颜色（var(--lh-chart-series-N) token 字符串或自定义色，模板直接消费） */
  color: string
  /** 是否被图例点击隐藏 */
  hidden: boolean
}

/** tooltip 单行 */
export interface LhChartTooltipRow {
  name: string
  value: string
  color: string
}

/** tooltip 视图状态 */
export interface LhChartTooltipState {
  visible: boolean
  /** 相对画布容器左上角的 px 定位 */
  left: number
  top: number
  /** 靠近画布顶部时翻转到下方，避免溢出 */
  below: boolean
  title: string
  rows: LhChartTooltipRow[]
}

/** 初始 tooltip 状态（hidden） */
export const LH_CHART_TOOLTIP_HIDDEN: LhChartTooltipState = {
  visible: false,
  left: 0,
  top: 0,
  below: false,
  title: '',
  rows: [],
}

/** 类型守卫：非法 type 值回退 line */
export function normalizeChartType(type: unknown): LhChartType {
  return LH_CHART_TYPE_CONST.includes(type as LhChartType) ? (type as LhChartType) : 'line'
}

/** labels 缺失时按最长数据序列生成索引兜底（'1'/'2'/…） */
export function resolveChartLabels(data: LhChartData | null | undefined): string[] {
  if (Array.isArray(data?.labels) && data!.labels!.length > 0) {
    return data!.labels!.slice()
  }
  const series = data?.series ?? []
  const maxLen = series.reduce((acc, s) => Math.max(acc, s?.data?.length ?? 0), 0)
  return Array.from({ length: maxLen }, (_, i) => String(i + 1))
}

/**
 * 构建视图状态（图表数据 / 图例显隐变化时复用）
 *
 * @param hidden 图例隐藏集合：bar/line 为系列序号，pie 为扇区序号
 */
export function buildChartViewState(
  props: LhChartResolvedProps,
  hidden: number[] = [],
): {
  legend: LhChartLegendItem[]
  empty: boolean
} {
  const type = normalizeChartType(props.type)
  const data = props.data ?? { series: [] }
  const labels = resolveChartLabels(data)
  const normalized = normalizeSeries(data.series ?? [], labels.length)

  let legend: LhChartLegendItem[]
  let empty: boolean
  if (type === 'pie' || type === 'donut') {
    // pie / donut 图例 = 扇区（首个系列的 data 与 labels 一一对应）
    const first = normalized[0]
    const sliceData = first?.data ?? []
    legend = sliceData.map((_, i) => ({
      index: i,
      name: labels[i] ?? String(i + 1),
      color: first ? resolveSeriesColor(first, i) : '',
      hidden: hidden.includes(i),
    }))
    const visibleValues = sliceData.filter((_, i) => !hidden.includes(i))
    // pie/donut：全零 / 全隐 → 扇区构不成，判空走占位（line/bar 全零仍是可绘的平线）
    empty = isChartEmpty(labels, data.series ?? []) || visibleValues.every((v) => v <= 0)
  } else {
    legend = normalized.map((s, i) => ({
      index: i,
      name: s.name,
      color: resolveSeriesColor(s, i),
      hidden: hidden.includes(i),
    }))
    empty =
      isChartEmpty(labels, data.series ?? []) ||
      (hidden.length > 0 && normalized.length > 0 && normalized.every((_, i) => hidden.includes(i)))
  }

  return { legend, empty }
}

/** 根元素类名（getChartClassNames 消费态 + 自定义类名） */
export function buildChartRootClass(props: LhChartResolvedProps, empty: boolean): string[] {
  return getChartClassNames({
    type: normalizeChartType(props.type),
    animated: props.animated,
    empty,
  })
}

/** 分图型默认绘图区内边距（bar/line/area 留 y 轴标签与 x 轴标签空间；pie 居中） */
export function buildChartLayout(type: LhChartType, width: number, height: number): LhChartLayout {
  if (type === 'pie' || type === 'donut') {
    return { width, height, padding: { top: 8, right: 8, bottom: 8, left: 8 } }
  }
  return { width, height, padding: { top: 16, right: 12, bottom: 24, left: 40 } }
}

/** 图例隐藏后的可视数据集（pie/donut 隐藏=对应扇区置 0，bar/line/area 隐藏=剔除系列） */
export function applyChartHidden(
  type: LhChartType,
  normalized: LhChartNormalizedSeries[],
  hidden: number[],
): LhChartNormalizedSeries[] {
  if (hidden.length === 0) return normalized
  if (type === 'pie' || type === 'donut') {
    return normalized.map((s, i) =>
      i === 0 ? { ...s, data: s.data.map((v, j) => (hidden.includes(j) ? 0 : v)) } : s,
    )
  }
  return normalized.filter((_, i) => !hidden.includes(i))
}

/** 几何体联合（按 type 分发构建） */
export type LhChartGeometry = LhBarGeometry | LhLineGeometry | LhAreaGeometry | LhPieGeometry

/** 分发构建几何体（重载按 type 精确收窄返回类型） */
export function buildChartGeometry(
  type: 'bar',
  labels: string[],
  series: LhChartNormalizedSeries[],
  layout: LhChartLayout,
  opts?: { smooth?: boolean; stack?: boolean; innerRadius?: number },
): LhBarGeometry
export function buildChartGeometry(
  type: 'line',
  labels: string[],
  series: LhChartNormalizedSeries[],
  layout: LhChartLayout,
  opts?: { smooth?: boolean; stack?: boolean; innerRadius?: number },
): LhLineGeometry
export function buildChartGeometry(
  type: 'area',
  labels: string[],
  series: LhChartNormalizedSeries[],
  layout: LhChartLayout,
  opts?: { smooth?: boolean; stack?: boolean; innerRadius?: number },
): LhAreaGeometry
export function buildChartGeometry(
  type: 'pie' | 'donut',
  labels: string[],
  series: LhChartNormalizedSeries[],
  layout: LhChartLayout,
  opts?: { smooth?: boolean; stack?: boolean; innerRadius?: number },
): LhPieGeometry
export function buildChartGeometry(
  type: LhChartType,
  labels: string[],
  series: LhChartNormalizedSeries[],
  layout: LhChartLayout,
  opts?: { smooth?: boolean; stack?: boolean; innerRadius?: number },
): LhChartGeometry
export function buildChartGeometry(
  type: LhChartType,
  labels: string[],
  series: LhChartNormalizedSeries[],
  layout: LhChartLayout,
  opts: { smooth?: boolean; stack?: boolean; innerRadius?: number } = {},
): LhChartGeometry {
  if (type === 'bar') {
    return opts.stack
      ? getStackedBarGeometry(labels, series, layout)
      : getBarGeometry(labels, series, layout)
  }
  if (type === 'pie' || type === 'donut') {
    const inner =
      typeof opts.innerRadius === 'number' && opts.innerRadius > 0
        ? opts.innerRadius
        : type === 'donut'
          ? LH_CHART_DONUT_INNER_RATIO
          : 0
    return getPieGeometry(labels, series, layout, { innerRadius: inner })
  }
  if (type === 'area') {
    return opts.stack
      ? getStackedAreaGeometry(labels, series, layout, { smooth: opts.smooth })
      : getAreaGeometry(labels, series, layout, { smooth: opts.smooth })
  }
  return getLineGeometry(labels, series, layout, { smooth: opts.smooth ?? false })
}

/** 命中结果（携带 kind 以区分 tooltip 回填口径） */
export type LhChartHit =
  | { kind: 'bar'; item: LhBarItem }
  | { kind: 'line'; point: LhLinePoint }
  | { kind: 'pie'; slice: LhPieSlice }

/** 分发命中检测 */
export function hitTestChart(
  type: LhChartType,
  geom: LhChartGeometry,
  x: number,
  y: number,
): LhChartHit | null {
  if (type === 'bar') {
    const item = hitTestBar(geom as LhBarGeometry, x, y)
    return item ? { kind: 'bar', item } : null
  }
  if (type === 'pie' || type === 'donut') {
    const slice = hitTestPie(geom as LhPieGeometry, x, y)
    return slice ? { kind: 'pie', slice } : null
  }
  const point = hitTestLine(geom as LhLineGeometry, x, y)
  return point ? { kind: 'line', point } : null
}

/** 触发 select 事件的 detail 形态 */
export interface LhChartSelectDetail {
  /** 类目（pie 为扇区标签） */
  label: string
  /** 系列名（line 十字线口径为空串，多系列值见 tooltip） */
  seriesName: string
  /** 原始数值 */
  value: number
  /** 画布坐标（相对画布容器左上角） */
  x: number
  y: number
}

/** 命中结果 → select 事件 detail */
export function hitToSelectDetail(hit: LhChartHit): LhChartSelectDetail {
  if (hit.kind === 'bar') {
    return {
      label: hit.item.label,
      seriesName: hit.item.seriesName,
      value: hit.item.value,
      x: hit.item.centerX,
      y: hit.item.y,
    }
  }
  if (hit.kind === 'line') {
    return {
      label: hit.point.label,
      seriesName: '',
      value: hit.point.value,
      x: hit.point.x,
      y: hit.point.y,
    }
  }
  return {
    label: hit.slice.label,
    seriesName: '',
    value: hit.slice.value,
    x: hit.slice.centerX,
    y: hit.slice.centerY,
  }
}

/** 命中结果 → tooltip 视图状态（line 为十字线口径：该类目全部系列） */
export function hitToTooltip(
  hit: LhChartHit,
  type: LhChartType,
  geom: LhChartGeometry,
): LhChartTooltipState {
  if (hit.kind === 'bar') {
    return {
      visible: true,
      left: hit.item.centerX,
      top: hit.item.y,
      below: hit.item.y < 56,
      title: hit.item.label,
      rows: [
        {
          name: hit.item.seriesName,
          value: formatChartValue(hit.item.value),
          color: hit.item.color,
        },
      ],
    }
  }
  if (hit.kind === 'line') {
    const lineGeom = geom as LhLineGeometry
    return {
      visible: true,
      left: hit.point.x,
      top: hit.point.y,
      below: hit.point.y < 56,
      title: hit.point.label,
      rows: lineGeom.items.map((item) => ({
        name: item.seriesName,
        value: formatChartValue(item.points[hit.point.labelIndex]?.value ?? 0),
        color: item.color,
      })),
    }
  }
  const percent = Math.round(hit.slice.ratio * 100)
  return {
    visible: true,
    left: hit.slice.centerX,
    top: hit.slice.centerY,
    below: hit.slice.centerY < 56,
    title: hit.slice.label,
    rows: [
      {
        name: hit.slice.label,
        value: `${formatChartValue(hit.slice.value)} · ${percent}%`,
        color: hit.slice.color,
      },
    ],
  }
}

/** 探针 token 名（与模板探针视图顺序一一对应） */
export const LH_CHART_PROBE_TOKENS = [
  '--lh-chart-series-1',
  '--lh-chart-series-2',
  '--lh-chart-series-3',
  '--lh-chart-series-4',
  '--lh-chart-series-5',
  '--lh-chart-series-6',
  '--lh-chart-axis-color',
  '--lh-chart-grid-color',
  '--lh-bg-color',
] as const

/** 探针 token → 回退色（LH_CHART_PROBE_TOKENS 同序） */
const PROBE_FALLBACKS: Record<string, string> = {
  '--lh-chart-series-1': LH_CHART_FALLBACK_COLORS.series[0],
  '--lh-chart-series-2': LH_CHART_FALLBACK_COLORS.series[1],
  '--lh-chart-series-3': LH_CHART_FALLBACK_COLORS.series[2],
  '--lh-chart-series-4': LH_CHART_FALLBACK_COLORS.series[3],
  '--lh-chart-series-5': LH_CHART_FALLBACK_COLORS.series[4],
  '--lh-chart-series-6': LH_CHART_FALLBACK_COLORS.series[5],
  '--lh-chart-axis-color': LH_CHART_FALLBACK_COLORS.axis,
  '--lh-chart-grid-color': LH_CHART_FALLBACK_COLORS.grid,
  '--lh-bg-color': LH_CHART_FALLBACK_COLORS.bg,
}

/**
 * 探针结果（按 DOM 顺序的颜色数组）→ token 映射 + 回退补全（缺项填同源回退色，
 * 供 canvas 绘制消费）
 */
export function completeProbeColors(colors: readonly (string | undefined)[]): Record<string, string> {
  return LH_CHART_PROBE_TOKENS.reduce<Record<string, string>>((acc, token, i) => {
    const value = colors[i]
    acc[token] = typeof value === 'string' && value ? value : PROBE_FALLBACKS[token]
    return acc
  }, {})
}

/**
 * canvas 颜色解析：几何体 color 字段为 `var(--lh-chart-series-N)` token 字符串
 * （模板直接消费；canvas 不能），按探针计算样式结果映射为具体颜色；未命中
 * 回退同源色板
 */
export function resolveCanvasColor(
  color: string,
  probeColors: Record<string, string>,
): string {
  if (typeof color !== 'string' || !color.startsWith('var(')) return color
  const close = color.indexOf(')')
  const token = color.slice(4, close === -1 ? undefined : close).trim()
  return probeColors[token] || PROBE_FALLBACKS[token] || color
}

// ============================================================================
// 组件胶水（useLhChart）：canvas 初始化 / 重绘调度 / 触摸命中 / 图例显隐
// 平台差异全部走 src/adapter/（canvas 节点、探针、dpr），本层零 uni API。
// ============================================================================

/** 触摸点（MP canvas 事件带 x/y 相对画布坐标；H5 只有 clientX/Y） */
interface LhChartTouchPoint {
  x?: number
  y?: number
  clientX?: number
  clientY?: number
}

/**
 * 触摸事件形态。touches 兼容 DOM TouchList（vue-tsc 对 @touchstart 的推断）与
 * MP 的事件数组（touches[i].x/y），统一按 ArrayLike 下标读取；currentTarget 在
 * vue-tsc 推断下是 EventTarget | null，captureTouchRect 内部运行时收窄。
 */
interface LhChartTouchEvent {
  touches?: ArrayLike<LhChartTouchPoint>
  changedTouches?: ArrayLike<LhChartTouchPoint>
  currentTarget?: unknown
}

/** 入场动画时长（与 wxapp 口径一致） */
const LH_CHART_ANIMATION_DURATION = 450

/** 实例唯一 id 序号（MP 端 SelectorQuery 走 id 选择器，须实例唯一） */
let chartSeq = 0

export function useLhChart(props: LhChartResolvedProps, emit: LhEmitFn<'select'>) {
  const instance = getCurrentInstance()

  /** 画布节点 id（实例唯一） */
  const canvasId = `lh-chart-canvas-${chartSeq++}`
  /** 图例隐藏集合（bar/line=系列序号，pie=扇区序号） */
  const legendHidden = ref<number[]>([])
  /** 触摸提示层状态 */
  const tooltip = ref<LhChartTooltipState>(LH_CHART_TOOLTIP_HIDDEN)

  // ── 视图状态（纯 computed，渲染层直接消费） ─────────────────────────
  const viewState = computed(() => buildChartViewState(props, legendHidden.value))
  const legendItems = computed(() => viewState.value.legend)
  const empty = computed(() => viewState.value.empty)
  const rootClass = computed(() => buildChartRootClass(props, empty.value))
  const emptyText = computed(() => props.emptyText || lhlocale.t('chart.empty', '暂无数据'))
  const ariaLabel = computed(() => lhlocale.t('chart.ariaLabel', '统计图'))
  const canvasHeight = computed(() => props.height)
  const legendVisible = computed(() => props.showLegend && !empty.value && legendItems.value.length > 0)

  // ── canvas 状态（非响应式，绘制层内部使用） ─────────────────────────
  let handle: LhCanvasHandle | null = null
  let currentGeometry: LhChartGeometry | null = null
  let currentLabels: string[] = []
  let lastHit: LhChartHit | null = null
  let touchRect: { left: number; top: number } | null = null
  let rafId = 0
  let renderPending = false
  let skipAnimation = false

  // ── 帧调度（MP canvas 节点 rAF / H5 window rAF / 兜底 setTimeout） ──
  function scheduleFrame(cb: () => void): number {
    const canvas = handle?.canvas
    if (canvas && typeof canvas.requestAnimationFrame === 'function') {
      return canvas.requestAnimationFrame(cb)
    }
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      return window.requestAnimationFrame(cb)
    }
    return setTimeout(cb, 16) as unknown as number
  }

  function cancelFrame(id: number): void {
    const canvas = handle?.canvas
    if (canvas && typeof canvas.cancelAnimationFrame === 'function') {
      canvas.cancelAnimationFrame(id)
      return
    }
    if (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(id)
      return
    }
    clearTimeout(id)
  }

  function cancelAnimation(): void {
    if (rafId) cancelFrame(rafId)
    rafId = 0
  }

  // ── 初始化与重绘 ────────────────────────────────────────────────────
  async function initCanvas(): Promise<void> {
    if (empty.value) {
      handle = null
      return
    }
    const next = await getLhCanvas2d(`#${canvasId}`, instance?.proxy ?? null)
    if (!next) {
      console.warn('[lh-ui/uniapp] lh-chart canvas 节点获取失败，图表未渲染')
      return
    }
    handle = next
    skipAnimation = false
    renderChart()
  }

  function scheduleRender(): void {
    if (renderPending) return
    renderPending = true
    nextTick(() => {
      renderPending = false
      // 首次渲染后 canvas 才存在；empty 切回 false 时节点刚重建，重初始化
      if (!handle || !empty.value) {
        initCanvas()
      } else {
        renderChart()
      }
    })
  }

  function renderChart(): void {
    if (!handle || empty.value) return
    const type = normalizeChartType(props.type)
    const labels = resolveChartLabels(props.data)
    const normalized = normalizeSeries(props.data?.series ?? [], labels.length)
    const visible = applyChartHidden(type, normalized, legendHidden.value)
    if (visible.length === 0) return

    const layout = buildChartLayout(type, handle.cssWidth, handle.cssHeight)
    const geom = buildChartGeometry(type, labels, visible, layout, {
      smooth: props.smooth,
      stack: props.stack,
      innerRadius: props.innerRadius,
    })
    currentGeometry = geom
    currentLabels = labels

    resolveTheme().then((probeColors) => {
      drawScene(probeColors, props.animated && !skipAnimation)
    })
  }

  /** 探针视图计算颜色 → token 映射（失败走 completeProbeColors 回退） */
  function resolveTheme(): Promise<Record<string, string>> {
    return getLhCanvasProbeColors('.lh-chart__probe', instance?.proxy ?? null)
      .then((colors) => completeProbeColors(colors))
      .catch(() => completeProbeColors([]))
  }

  function drawScene(probeColors: Record<string, string>, animated: boolean): void {
    if (!handle || !currentGeometry) return
    const type = normalizeChartType(props.type)
    const layout = buildChartLayout(type, handle.cssWidth, handle.cssHeight)
    const theme = buildCanvasTheme(probeColors, LH_CHART_FALLBACK_COLORS)
    const geom = currentGeometry

    if (!animated) {
      drawChartScene(handle.ctx, type, geom, layout, currentLabels, theme, {
        probeColors,
        progress: 1,
      })
      return
    }

    cancelAnimation()
    const start = Date.now()
    const step = () => {
      if (!handle) return
      const progress = Math.min(1, (Date.now() - start) / LH_CHART_ANIMATION_DURATION)
      drawChartScene(handle.ctx, type, geom, layout, currentLabels, theme, {
        probeColors,
        progress,
      })
      if (progress < 1) {
        rafId = scheduleFrame(step)
      } else {
        rafId = 0
      }
    }
    rafId = scheduleFrame(step)
  }

  // ── 触摸命中（tooltip + select 事件） ───────────────────────────────
  function touchPoint(event: LhChartTouchEvent): { x: number; y: number } | null {
    const t = event.touches?.[0] ?? event.changedTouches?.[0]
    if (!t) return null
    if (typeof t.x === 'number' && typeof t.y === 'number') return { x: t.x, y: t.y }
    if (
      typeof t.clientX === 'number' &&
      typeof t.clientY === 'number' &&
      touchRect
    ) {
      return { x: t.clientX - touchRect.left, y: t.clientY - touchRect.top }
    }
    return null
  }

  /** H5 触摸事件无 x/y，起手时捕获画布矩形供 clientX 兜底换算（MP 走 touches[i].x/y） */
  function captureTouchRect(event: LhChartTouchEvent): void {
    const target = event.currentTarget as
      | { getBoundingClientRect?: () => { left: number; top: number } }
      | null
      | undefined
    const rect = target?.getBoundingClientRect?.()
    if (rect) touchRect = { left: rect.left, top: rect.top }
  }

  function applyTouchHit(event: LhChartTouchEvent): void {
    if (!props.showTooltip || empty.value || !currentGeometry) return
    const point = touchPoint(event)
    if (!point) return
    const hit = hitTestChart(normalizeChartType(props.type), currentGeometry, point.x, point.y)
    if (!hit) {
      if (tooltip.value.visible) tooltip.value = LH_CHART_TOOLTIP_HIDDEN
      lastHit = null
      return
    }
    lastHit = hit
    tooltip.value = hitToTooltip(hit, normalizeChartType(props.type), currentGeometry)
  }

  function onTouchStart(event: LhChartTouchEvent): void {
    captureTouchRect(event)
    applyTouchHit(event)
  }

  function onTouchMove(event: LhChartTouchEvent): void {
    applyTouchHit(event)
  }

  function onTouchEnd(): void {
    // 抬手提交 select 事件并收起 tooltip（命中数据见 detail）
    if (lastHit) {
      emit('select', hitToSelectDetail(lastHit))
      lastHit = null
    }
    if (tooltip.value.visible) tooltip.value = LH_CHART_TOOLTIP_HIDDEN
  }

  /** 图例点击：切换系列 / 扇区显隐并重绘 */
  function onLegendTap(index: number): void {
    if (!Number.isFinite(index)) return
    const hidden = legendHidden.value
    legendHidden.value = hidden.includes(index)
      ? hidden.filter((i) => i !== index)
      : hidden.concat(index)
    scheduleRender()
  }

  // ── 生命周期（createSelectorQuery 必须在 mounted 之后——getRect 同款红线） ──
  onMounted(() => {
    if (!empty.value) initCanvas()
  })

  watch(
    () => [props.data, props.type, props.smooth, props.stack, props.innerRadius, props.animated],
    () => scheduleRender(),
    { deep: true },
  )
  watch(
    () => props.height,
    () => {
      // 画布 CSS 高度变化 → 重建后备存储（backing store）后重绘
      nextTick(() => initCanvas())
    },
  )
  onBeforeUnmount(() => {
    cancelAnimation()
    handle = null
  })

  return {
    canvasId,
    rootClass,
    legendItems,
    legendVisible,
    empty,
    emptyText,
    ariaLabel,
    canvasHeight,
    tooltip,
    showLegend: computed(() => props.showLegend),
    showTooltip: computed(() => props.showTooltip),
    rootStyle: computed(() => sxToStyle(props.sx ?? {})),
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onLegendTap,
  }
}
