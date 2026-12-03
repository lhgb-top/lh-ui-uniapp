import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import {
  drawQrcodeToCanvas,
  encodeQrcode,
  LH_QRCODE_DEFAULTS,
  normalizeQrcodeLevel,
  normalizeQrcodeVersion,
} from '@lh-ui/share/core/qrcode'
import type { LhQrcodeEccLevel, LhQrcodeMatrix } from '@lh-ui/share/core/qrcode'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getLhCanvas2d, type LhCanvasHandle } from '@/adapter/canvas'
import type { LhQrcodeProps, LhQrcodeResolvedProps } from './types'

/**
 * Qrcode 二维码胶水层：share/core/qrcode 纯函数组合
 *
 * 对应 plus 仓的 qrcode 组件；【uni-app 差异】小程序模板不支持 SVG，
 * 本端为 **canvas 2d 形态**（与 lh-chart / lh-circle-progress 同一消费模式）：
 *   - `<canvas type="2d">` 画布宽高 = size（px），挂载后取 canvas 2d
 *     上下文（src/adapter/canvas 统一 H5 / MP 双端）；
 *   - 编码全部走 share core 的 encodeQrcode（自研纯 JS 编码器，UTF-8 字节
 *     模式 + Reed-Solomon 纠错 + 掩码择优），本层零编码算法；
 *   - 绘制全部走 share core 的 drawQrcodeToCanvas（含静默区背景填充），
 *     cell = 画布逻辑尺寸 / (modules + 2 * margin)；
 *   - 空 value 或编码异常（超容量等）try/catch 守卫降级空态：清空画布、
 *     控制台告警，视图层不抛错。
 *
 * 令牌兜底色：canvas 不能消费 `var(--lh-*)` 字符串，未传 color / bgColor
 * 时取 share styles/qrcode 里令牌的字面量回退色（改令牌须双向同步，
 * 与 lh-circle-progress 的兜底色同一约定）。
 *
 * 视图状态（类名 / 无障碍）全部为纯 computed；组件无事件、无插槽、纯受控。
 */
export { LH_QRCODE_DEFAULTS } from '@lh-ui/share/core/qrcode'

/** 画布默认尺寸 px（share qrcode 契约：--lh-qrcode-size 令牌默认 120px） */
export const LH_QRCODE_DEFAULT_SIZE = 120

/**
 * 前景色兜底：share styles 的 `--lh-text-primary` 令牌字面量回退。
 * 改令牌字面量须与 share styles/qrcode/index.scss 双向同步。
 */
export const LH_QRCODE_COLOR_FALLBACK = '#1D2129'

/**
 * 背景色兜底：share styles 的 `--lh-bg-color` 令牌字面量回退。
 * 改令牌字面量须与 share styles/qrcode/index.scss 双向同步。
 */
export const LH_QRCODE_BG_FALLBACK = '#FFFFFF'

/** 前景色归一：自定义色直透，未传取令牌字面量兜底色 */
export function resolveQrcodeColor(color?: string): string {
  const c = typeof color === 'string' ? color.trim() : ''
  return c || LH_QRCODE_COLOR_FALLBACK
}

/** 背景色归一：自定义色直透，未传取令牌字面量兜底色 */
export function resolveQrcodeBgColor(bgColor?: string): string {
  const c = typeof bgColor === 'string' ? bgColor.trim() : ''
  return c || LH_QRCODE_BG_FALLBACK
}

/** 静默区归一（与 encodeQrcode 内部口径一致：非负整数，否则取默认 4） */
export function normalizeQrcodeMargin(margin?: number): number {
  const m = Number(margin ?? LH_QRCODE_DEFAULTS.margin)
  return Number.isInteger(m) && m >= 0 ? m : LH_QRCODE_DEFAULTS.margin
}

/**
 * 无障碍属性包（纯函数可单测）：
 * 根节点 role="img"，可达名称默认取编码文本（空值时用通用名称）。
 */
export function getQrcodeAria(value?: string): { role: 'img'; 'aria-label': string } {
  const text = typeof value === 'string' ? value.trim() : ''
  return { role: 'img', 'aria-label': text || '二维码' }
}

/** canvas 绘制参数（encodeQrcode + drawQrcodeToCanvas 共用，纯函数可单测） */
export interface LhQrcodeDrawParams {
  /** 编码文本 */
  value: string
  /** 纠错级别（归一后） */
  level: LhQrcodeEccLevel
  /** 版本（归一后；0 = 自动） */
  version: number
  /** 静默区模块数（归一后） */
  margin: number
  /** 前景色（令牌兜底后） */
  color: string
  /** 背景色（令牌兜底后） */
  bgColor: string
  /** 画布尺寸 px */
  size: number
}

/**
 * 消费端 props → canvas 绘制参数（归一 / 默认值 / 颜色归一一站式收口）。
 * 与 wxapp 仓 qrcode 的同构函数同语义（随各端各自实现）。
 */
export function buildQrcodeDrawParams(props: LhQrcodeProps): LhQrcodeDrawParams {
  return {
    value: typeof props.value === 'string' ? props.value : '',
    level: normalizeQrcodeLevel(props.level as string | undefined),
    version: normalizeQrcodeVersion(props.version),
    margin: normalizeQrcodeMargin(props.margin),
    color: resolveQrcodeColor(props.color),
    bgColor: resolveQrcodeBgColor(props.bgColor),
    size: typeof props.size === 'number' && props.size > 0 ? props.size : LH_QRCODE_DEFAULT_SIZE,
  }
}

/** 实例唯一 id 序号（MP 端 SelectorQuery 走 id 选择器，须实例唯一） */
let qrcodeSeq = 0

export function useLhQrcode(props: LhQrcodeResolvedProps) {
  const instance = getCurrentInstance()

  /** 画布节点 id（实例唯一） */
  const canvasId = `lh-qrcode-canvas-${qrcodeSeq++}`

  // ── 视图状态（纯 computed，渲染层直接消费） ─────────────────────────
  /** 根类名：lh-qrcode */
  const rootClasses = computed(() => ['lh-qrcode'])
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))
  /** 无障碍属性包（role=img + 可达名称） */
  const ariaAttrs = computed(() => getQrcodeAria(props.value))
  /** aria-label（默认取编码文本，空值时为通用名称「二维码」） */
  const ariaLabel = computed(() => ariaAttrs.value['aria-label'])
  /** 画布尺寸（px；display:block 消除 inline 基线缝隙） */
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
      console.warn('[lh-ui/uniapp] lh-qrcode canvas 节点获取失败，二维码未渲染')
      return
    }
    handle = next
    renderQrcode()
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
        renderQrcode()
      }
    })
  }

  function renderQrcode(): void {
    if (!handle) return
    const params = buildQrcodeDrawParams(props)
    const ctx = handle.ctx as unknown as CanvasRenderingContext2D
    // 画布逻辑尺寸取节点实测值（dpr 缩放已在 adapter 内处理）
    const size = handle.cssWidth || params.size
    ctx.clearRect(0, 0, size, size)
    // 空 value → 空态：清空画布，不编码不绘制
    if (!params.value) return
    let matrix: LhQrcodeMatrix
    try {
      matrix = encodeQrcode(params.value, {
        level: params.level,
        version: params.version,
        margin: params.margin,
      })
    } catch (err) {
      // 超容量等编码异常 → 降级空态（清空画布 + 告警），视图层不抛错
      console.warn('[lh-ui/uniapp] lh-qrcode 编码失败，降级空态：', err)
      return
    }
    // cell = 画布逻辑尺寸 / (modules + 2 * margin)
    const cell = size / (matrix.size + matrix.margin * 2)
    drawQrcodeToCanvas(matrix, ctx, {
      color: params.color,
      bgColor: params.bgColor,
      cell,
    })
  }

  // ── 生命周期（createSelectorQuery 必须在 mounted 之后——getRect 同款红线） ──
  onMounted(() => {
    initCanvas()
  })

  watch(
    () => [
      props.value,
      props.level,
      props.version,
      props.margin,
      props.color,
      props.bgColor,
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
    ariaAttrs,
    ariaLabel,
    canvasStyle,
  }
}
