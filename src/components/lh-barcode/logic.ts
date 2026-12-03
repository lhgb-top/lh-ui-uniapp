import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { drawBarcodeToCanvas, encodeBarcode, resolveBarcodeProps } from '@lh-ui/share/core/barcode'
import type { LhBarcodeEncodeResult } from '@lh-ui/share/core/barcode'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getLhCanvas2d, type LhCanvasHandle } from '@/adapter/canvas'
import { lhlocale } from '@/adapter/locale'
import type { LhBarcodeResolvedProps } from './types'

/** 模块宽度 px（canvas 画布尺寸 = 模块总数 × 模块宽，绘制时按实测画布重算 cell） */
export const LH_BARCODE_MODULE_PX = 2

/**
 * 前景色兜底：share styles 的 `--lh-text-primary` 令牌字面量回退。
 * 改令牌字面量须与 share styles/barcode/index.scss 双向同步（同 lh-qrcode）。
 */
export const LH_BARCODE_COLOR_FALLBACK = '#1D2129'

/**
 * 背景色兜底：share styles 的 `--lh-bg-color` 令牌字面量回退。
 * 改令牌字面量须与 share styles/barcode/index.scss 双向同步（同 lh-qrcode）。
 */
export const LH_BARCODE_BG_FALLBACK = '#FFFFFF'

/** 前景色归一：自定义色直透，未传取令牌字面量兜底色 */
export function resolveBarcodeColor(color?: string): string {
  const c = typeof color === 'string' ? color.trim() : ''
  return c || LH_BARCODE_COLOR_FALLBACK
}

/** 背景色归一：自定义色直透，未传取令牌字面量兜底色 */
export function resolveBarcodeBgColor(bgColor?: string): string {
  const c = typeof bgColor === 'string' ? bgColor.trim() : ''
  return c || LH_BARCODE_BG_FALLBACK
}

/** canvas 绘制参数（encodeBarcode + drawBarcodeToCanvas 共用，纯函数可单测） */
export interface LhBarcodeDrawParams {
  /** 编码内容 */
  value: string
  /** 编码制式 */
  type: LhBarcodeEncodeResult['type']
  /** 条高 px */
  height: number
  /** 左右静区模块数 */
  margin: number
  /** 前景色（令牌兜底后） */
  color: string
  /** 背景色（令牌兜底后） */
  bgColor: string
  /** 是否显示底部可读数字 */
  showText: boolean
}

/**
 * 消费端 props → canvas 绘制参数（归一 / 默认值 / 颜色归一一站式收口）。
 * 与 wxapp 仓 barcode 的同构函数同语义（随各端各自实现）。
 */
export function buildBarcodeDrawParams(props: LhBarcodeResolvedProps): LhBarcodeDrawParams {
  const resolved = resolveBarcodeProps(props)
  return {
    value: typeof props.value === 'string' ? props.value : '',
    type: resolved.type,
    height: resolved.height > 0 ? resolved.height : 1,
    margin: resolved.margin >= 0 ? resolved.margin : 0,
    color: resolveBarcodeColor(props.color),
    bgColor: resolveBarcodeBgColor(props.bgColor),
    showText: resolved.showText,
  }
}

/**
 * 编码结果计算（纯函数可单测）：空 value → null 空态；
 * 编码异常（EAN13 校验位不匹配 / CODE128 非 ASCII）→ null，由调用方告警降级。
 */
export function buildBarcodeEncodeResult(
  params: LhBarcodeDrawParams,
): LhBarcodeEncodeResult | null {
  if (!params.value) return null
  try {
    return encodeBarcode(params.value, { type: params.type, margin: params.margin })
  } catch {
    return null
  }
}

/** 实例唯一 id 序号（MP 端 SelectorQuery 走 id 选择器，须实例唯一，同 lh-qrcode） */
let barcodeSeq = 0

/**
 * Barcode 条形码胶水层：share/core/barcode 纯函数组合
 *
 * 对应 plus 仓的 barcode 组件；【uni-app 差异】小程序模板不支持 SVG，
 * 本端为 **canvas 2d 形态**（与 lh-qrcode 同一消费模式）：
 *   - `<canvas type="2d">` 画布宽 = 模块总数 × 模块宽（LH_BARCODE_MODULE_PX）、
 *     高 = 条高，挂载后取 canvas 2d 上下文（adapter/canvas 统一 H5 / MP 双端）；
 *   - 编码全部走 share core 的 encodeBarcode（CODE128 A/B/C 择优 + mod 103
 *     校验位 / EAN-13 含校验位），本层零编码算法；
 *   - 绘制全部走 share core 的 drawBarcodeToCanvas（仅画条模块，
 *     背景由本层先铺全幅），cell = 画布逻辑宽度 / 模块总数；
 *   - 空 value 或编码异常 try/catch 守卫降级空态：清空画布、控制台告警，
 *     视图层不抛错（同 lh-qrcode 口径）。
 *
 * 令牌兜底色：canvas 不能消费 `var(--lh-*)` 字符串，未传 color / bgColor
 * 时取 share styles 里令牌的字面量回退色（同 lh-qrcode 约定）。
 */
export function useLhBarcode(props: LhBarcodeResolvedProps) {
  const instance = getCurrentInstance()

  /** 画布节点 id（实例唯一） */
  const canvasId = `lh-barcode-canvas-${barcodeSeq++}`

  // ── 视图状态（纯 computed，渲染层直接消费） ─────────────────────────
  const rootClasses = computed(() => ['lh-barcode'])
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** canvas 绘制参数（归一一站式收口） */
  const drawParams = computed(() => buildBarcodeDrawParams(props))

  /** 编码结果（空 value / 编码异常 → null 空态） */
  const encodeResult = computed(() => buildBarcodeEncodeResult(drawParams.value))

  /** 模块总数（空态取 0 → 画布零宽隐藏） */
  const modules = computed(() => encodeResult.value?.modules ?? 0)

  /** 画布尺寸 px（display:block 消除 inline 基线缝隙） */
  const canvasStyle = computed(() => ({
    width: `${modules.value * LH_BARCODE_MODULE_PX}px`,
    height: `${drawParams.value.height}px`,
    display: 'block',
  }))

  /** 可读数字（EAN13 为 13 位数字；CODE128 为原文；空态不渲染） */
  const barcodeText = computed(() => encodeResult.value?.text ?? '')

  /** 无障碍标签：语言包「条形码」+ 编码内容（空值回退通用名称） */
  const ariaLabel = computed(() => {
    void lhlocale.version.value
    const name = lhlocale.t('ariaLabels.barcode', '条形码')
    const value = typeof props.value === 'string' ? props.value.trim() : ''
    return value ? `${name}：${value}` : name
  })

  // ── canvas 状态（非响应式，绘制层内部使用） ─────────────────────────
  let handle: LhCanvasHandle | null = null
  let renderPending = false

  // ── 初始化与重绘 ────────────────────────────────────────────────────
  async function initCanvas(): Promise<void> {
    const next = await getLhCanvas2d(`#${canvasId}`, instance?.proxy ?? null)
    if (!next) {
      handle = null
      console.warn('[lh-ui/uniapp] lh-barcode canvas 节点获取失败，条形码未渲染')
      return
    }
    handle = next
    renderBarcode()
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
        renderBarcode()
      }
    })
  }

  function renderBarcode(): void {
    if (!handle) return
    const params = drawParams.value
    const result = encodeResult.value
    const ctx = handle.ctx as unknown as CanvasRenderingContext2D
    // 画布逻辑尺寸取节点实测值（dpr 缩放已在 adapter 内处理）
    const width = handle.cssWidth || modules.value * LH_BARCODE_MODULE_PX
    const height = handle.cssHeight || params.height
    ctx.clearRect(0, 0, width, height)
    // 空 value / 编码异常 → 空态：清空画布，不编码不绘制
    if (!result) return
    // 背景全幅（drawBarcodeToCanvas 只画条模块，背景由本层铺）
    ctx.fillStyle = params.bgColor
    ctx.fillRect(0, 0, width, height)
    // cell = 画布逻辑宽度 / 模块总数；条高取画布逻辑高度（前景色由 core 绘制函数落下）
    drawBarcodeToCanvas(result, ctx, {
      cell: width / result.modules,
      height,
      color: params.color,
    })
  }

  // ── 生命周期（createSelectorQuery 必须在 mounted 之后——getRect 同款红线） ──
  onMounted(() => {
    if (modules.value === 0) return
    initCanvas()
  })

  watch(
    () => [props.value, props.type, props.margin, props.color, props.bgColor, props.height],
    () => scheduleRender(),
    { deep: true },
  )

  onBeforeUnmount(() => {
    handle = null
  })

  return {
    canvasId,
    rootClasses,
    sxStyle,
    canvasStyle,
    barcodeText,
    ariaLabel,
    encodeResult,
  }
}
