import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import {
  clampPercent,
  drawCircleArc,
  drawCircleTrack,
  formatCircleText,
  getCircleProgressAria,
  getCircleProgressClassNames,
  LH_CIRCLE_PROGRESS_DEFAULTS,
  resolveCircleColors,
  resolveCircleProgressProps,
} from '@lh-ui/share/core/circle-progress'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getLhCanvas2d, type LhCanvasHandle } from '@/adapter/canvas'
import type { LhCircleProgressLinecap } from '@lh-ui/share/core/circle-progress'
import type { LhCircleProgressProps, LhCircleProgressResolvedProps } from './types'

/**
 * CircleProgress 进度环胶水层：share/core/circle-progress 纯函数组合
 *
 * 对应 plus 仓的 circle-progress 组件；【uni-app 差异】小程序模板不支持 SVG，
 * 本端为 **canvas 2d 形态**（与 lh-chart 同一消费模式）：
 *   - `<canvas type="2d">` 画布宽高 = size（px，lh-chart 口径），挂载后取
 *     canvas 2d 上下文（src/adapter/canvas 统一 H5 / MP 双端）；
 *   - 绘制全部走 share core 的 drawCircleTrack（轨道圆）+ drawCircleArc
 *     （进度弧，含渐变与逆时针换算），本层零绘制算法；
 *   - 文字用绝对定位 view 覆盖在 canvas 上（lh-circle-progress__text），
 *     默认文案 formatCircleText，default slot 覆盖。
 *
 * 令牌兜底色：canvas 不能消费 `var(--lh-*)` 字符串，未传 trackColor / color
 * 时取 share styles/circle-progress 里令牌的字面量回退色（改令牌须双向同步，
 * 与 lh-chart 的 LH_CHART_FALLBACK_COLORS 同一约定）。
 *
 * 视图状态（类名 / 文案 / 无障碍）全部为纯 computed；组件无事件、纯受控。
 */
export { LH_CIRCLE_PROGRESS_DEFAULTS } from '@lh-ui/share/core/circle-progress'

/**
 * 轨道色兜底：share styles 的 `--lh-bg-color-disabled` 令牌字面量回退。
 * 改令牌字面量须与 share styles/circle-progress/index.scss 双向同步。
 */
export const LH_CIRCLE_PROGRESS_TRACK_FALLBACK = '#EDE8E0'

/**
 * 进度弧色兜底：share styles 的 `--lh-primary-color` 令牌字面量回退。
 * 改令牌字面量须与 share styles/circle-progress/index.scss 双向同步。
 */
export const LH_CIRCLE_PROGRESS_ARC_FALLBACK = '#2B4C7C'

/** 轨道色归一：自定义色直透，未传取令牌字面量兜底色 */
export function resolveCircleTrackColor(trackColor?: string): string {
  const color = typeof trackColor === 'string' ? trackColor.trim() : ''
  return color || LH_CIRCLE_PROGRESS_TRACK_FALLBACK
}

/** 进度弧色组归一：resolveCircleColors 归一后补兜底单色（canvas 至少一色） */
export function resolveCircleArcColors(color?: string | string[]): string[] {
  const resolved = resolveCircleColors(color)
  return resolved.colors.length > 0 ? resolved.colors : [LH_CIRCLE_PROGRESS_ARC_FALLBACK]
}

/** canvas 绘制参数（drawCircleTrack / drawCircleArc 共用，纯函数可单测） */
export interface LhCircleDrawParams {
  /** 环尺寸（直径） */
  size: number
  /** 描边宽度 */
  strokeWidth: number
  /** 进度百分比（0-100，已钳制） */
  percent: number
  /** 轨道色（令牌兜底后） */
  trackColor: string
  /** 进度弧色组（单色或 ≥2 渐变色；兜底后保证非空） */
  arcColors: string[]
  /** 起始角度（12 点钟为 0，顺时针为正） */
  startAngle: number
  /** 顺时针 */
  clockwise: boolean
  /** 端点形状 */
  linecap: LhCircleProgressLinecap
}

/**
 * 消费端 props → canvas 绘制参数（钳制 / 默认值 / 颜色归一一站式收口）。
 * 与 wxapp 仓 circle-progress 的同构函数同语义（随各端各自实现）。
 */
export function buildCircleDrawParams(props: LhCircleProgressProps): LhCircleDrawParams {
  const resolved = resolveCircleProgressProps(props)
  return {
    size: resolved.size,
    strokeWidth: resolved.strokeWidth,
    percent: resolved.percent,
    trackColor: resolveCircleTrackColor(props.trackColor),
    arcColors: resolveCircleArcColors(props.color),
    startAngle: resolved.startAngle,
    clockwise: resolved.clockwise,
    // resolveCircleProgressProps 未收 linecap，就地按默认值兜底
    linecap: props.linecap ?? LH_CIRCLE_PROGRESS_DEFAULTS.linecap,
  }
}

/** 实例唯一 id 序号（MP 端 SelectorQuery 走 id 选择器，须实例唯一） */
let circleProgressSeq = 0

export function useLhCircleProgress(props: LhCircleProgressResolvedProps) {
  const instance = getCurrentInstance()

  /** 画布节点 id（实例唯一） */
  const canvasId = `lh-circle-progress-canvas-${circleProgressSeq++}`

  // ── 视图状态（纯 computed，渲染层直接消费） ─────────────────────────
  /** 根类名：lh-circle-progress + 无文案 --no-text 修饰 */
  const rootClasses = computed(() => getCircleProgressClassNames({ showText: props.showText }))
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))
  /** 钳制后的进度（与 lh-progress 同口径：文案 / aria / 绘制统一消费钳制值） */
  const clamped = computed(() => clampPercent(props.modelValue))
  /** 默认文案（format 优先；slot 覆盖渲染） */
  const text = computed(() => formatCircleText(clamped.value, props.format))
  /** 无障碍属性包（role=progressbar + 值域 + 可选可达名称） */
  const ariaAttrs = computed(() =>
    getCircleProgressAria({ percentage: clamped.value, label: props.label }),
  )
  /** aria-valuenow（getCircleProgressAria 的钳制百分比；模板按 number 消费） */
  const ariaValueNow = computed(() => ariaAttrs.value['aria-valuenow'] as number | undefined)
  /** aria-label（未传时为 undefined，属性不渲染） */
  const ariaLabel = computed(() => ariaAttrs.value['aria-label'] as string | undefined)
  /** 画布尺寸（px，直径；display:block 消除 inline 基线缝隙） */
  const canvasStyle = computed(() => ({
    width: `${props.size}px`,
    height: `${props.size}px`,
    display: 'block',
  }))

  // ── canvas 状态（非响应式，绘制层内部使用） ─────────────────────────
  let handle: LhCanvasHandle | null = null
  let renderPending = false

  // ── 初始化与重绘 ────────────────────────────────────────────────────
  async function initCanvas(): Promise<void> {
    const next = await getLhCanvas2d(`#${canvasId}`, instance?.proxy ?? null)
    if (!next) {
      handle = null
      console.warn('[lh-ui/uniapp] lh-circle-progress canvas 节点获取失败，进度环未渲染')
      return
    }
    handle = next
    renderCircle()
  }

  function scheduleRender(): void {
    if (renderPending) return
    renderPending = true
    nextTick(() => {
      renderPending = false
      // 首次渲染后 canvas 才存在；取上下文失败时 handle 为 null，重试初始化
      if (!handle) {
        initCanvas()
      } else {
        renderCircle()
      }
    })
  }

  function renderCircle(): void {
    if (!handle) return
    const params = buildCircleDrawParams(props)
    const ctx = handle.ctx as unknown as CanvasRenderingContext2D
    // 画布逻辑尺寸取节点实测值（dpr 缩放已在 adapter 内处理）
    const size = handle.cssWidth || params.size
    ctx.clearRect(0, 0, size, size)
    // 轨道圆（底层灰圈）
    drawCircleTrack({
      ctx,
      size,
      strokeWidth: params.strokeWidth,
      color: params.trackColor,
      linecap: params.linecap,
    })
    // 进度弧（上层彩圈；颜色组 ≥2 时 share core 内部建线性渐变）
    drawCircleArc({
      ctx,
      size,
      strokeWidth: params.strokeWidth,
      percent: params.percent,
      colors: params.arcColors,
      startAngle: params.startAngle,
      clockwise: params.clockwise,
      linecap: params.linecap,
    })
  }

  // ── 生命周期（createSelectorQuery 必须在 mounted 之后——getRect 同款红线） ──
  onMounted(() => {
    initCanvas()
  })

  watch(
    () => [
      props.modelValue,
      props.size,
      props.strokeWidth,
      props.color,
      props.clockwise,
      props.startAngle,
      props.linecap,
    ],
    () => scheduleRender(),
    { deep: true },
  )
  watch(
    () => props.size,
    () => {
      // 画布 CSS 尺寸变化 → 重建后备存储（backing store）后重绘
      nextTick(() => initCanvas())
    },
  )

  onBeforeUnmount(() => {
    handle = null
  })

  return {
    canvasId,
    rootClasses,
    sxStyle,
    text,
    ariaAttrs,
    ariaValueNow,
    ariaLabel,
    canvasStyle,
  }
}
