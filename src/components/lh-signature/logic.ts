import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  drawSmoothSegment,
  drawStroke,
  isSnapshotEmpty,
  pushStroke,
  redrawSnapshot,
  toSignaturePoint,
  undoStroke,
} from '@lh-ui/share/core/signature'
import type { LhSignaturePoint, LhSignatureSnapshot } from '@lh-ui/share/core/signature'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LH_IS_H5 } from '@/adapter/platform'
import { getLhCanvas2d, type LhCanvasHandle } from '@/adapter/canvas'
import { getSingleLhRect } from '@/adapter/getRect'
import type { LhDOMRectLike } from '@lh-ui/share/core/shared/popper'
import type { LhEmitFn } from '@/types/emit'
import type { LhSignatureResolvedProps } from './types'

/**
 * Signature 签名胶水层：share/core/signature 纯函数组合
 *
 * canvas 2d 形态（与 lh-qrcode / lh-circle-progress 同一消费模式）：
 *   - `<canvas type="2d">`，挂载后经 src/adapter/canvas 取上下文（H5 / MP 双端），
 *     dpr 缩放由 adapter 处理，绘制层只按 CSS 逻辑像素坐标作画；
 *   - touch 事件（H5 与 MP 均为 touchstart/touchmove/touchend，touches[0] 取坐标）
 *     归一为 LhSignaturePoint（toSignaturePoint，layout 偏移取组件位置），增量
 *     喂 drawSmoothSegment 平滑绘制；单笔收笔整笔重绘兜底（drawStroke 单点圆点）；
 *   - undo 走快照（pushStroke / undoStroke）+ redrawSnapshot 整体重绘；
 *   - 橡皮擦：destination-out 合成，快照里按笔记录擦除标记，重绘时第二轮擦除；
 *   - 空态：无笔迹时渲染 `__placeholder` 提示层（pointer-events: none 不挡笔）。
 *
 * 令牌兜底色：canvas 不能消费 `var(--lh-*)` 字符串，未传 penColor 时取
 * share styles/signature 里令牌的字面量回退色（改令牌须双向同步，
 * 与 lh-qrcode 的兜底色同一约定）。
 */
export { LH_SIGNATURE_DEFAULTS } from '@lh-ui/share/core/signature'

/**
 * 笔色兜底：share styles 的 `--lh-text-primary` 令牌字面量回退。
 * 改令牌字面量须与 share styles/signature/index.scss 双向同步。
 */
export const LH_SIGNATURE_PEN_FALLBACK = '#1D2129'

/** 触控事件最小形态（H5 TouchEvent 与 MP 事件对象共用，VTU 触发器同口径） */
type LhTouchEvent = TouchEvent | { touches: Array<{ clientX: number; clientY: number }> }

/** 笔色归一：自定义色直透，未传取令牌字面量兜底色 */
export function resolveSignaturePenColor(penColor?: string): string {
  const c = typeof penColor === 'string' ? penColor.trim() : ''
  return c || LH_SIGNATURE_PEN_FALLBACK
}

/** 无障碍标签（share core 无 signature aria 契约，端侧兜底纯函数） */
export function getSignatureAria(disabled?: boolean): string {
  return disabled ? '签名画布（已禁用）' : '签名画布'
}

/** 实例唯一 id 序号（MP 端 SelectorQuery 走 id 选择器，须实例唯一） */
let signatureSeq = 0

export function useLhSignature(props: LhSignatureResolvedProps, emit: LhEmitFn<'start' | 'signing' | 'end'>) {
  const instance = getCurrentInstance()

  /** 画布节点 id（实例唯一） */
  const canvasId = `lh-signature-canvas-${signatureSeq++}`

  // ── 视图状态（纯 computed，渲染层直接消费） ─────────────────────────
  const rootClasses = computed(() => [
    'lh-signature',
    ...(props.disabled ? ['lh-signature--disabled'] : []),
    ...(props.eraser ? ['lh-signature--eraser'] : []),
  ])
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))
  /** 无障碍标签 */
  const ariaLabel = computed(() => getSignatureAria(props.disabled))
  /** 画布样式（宽度 100% 撑满容器，高度由 height prop 决定） */
  const canvasStyle = computed(() => ({
    width: '100%',
    height: `${props.height}px`,
    display: 'block',
  }))
  /** 空态提示是否可见（响应式，供模板 v-if） */
  const blank = ref(true)

  // ── canvas 与笔迹状态（非响应式，绘制层内部使用） ──────────────────
  let handle: LhCanvasHandle | null = null
  /** 画布相对视口的位置（touch 坐标换算基准，touchstart 时按需刷新） */
  let layoutRect: LhDOMRectLike | null = null
  /** 笔迹快照（undo 栈的数据源） */
  let snapshot: LhSignatureSnapshot = { strokes: [] }
  /** 与 snapshot.strokes 并列的擦除标记（同下标，true = 该笔为橡皮擦） */
  const eraserFlags: boolean[] = []
  /** 当前正在绘制的一笔 */
  let currentStroke: LhSignaturePoint[] = []
  let drawing = false
  let renderPending = false

  // ── 初始化与重绘 ────────────────────────────────────────────────────
  async function refreshLayout(): Promise<void> {
    try {
      layoutRect = await getSingleLhRect(`#${canvasId}`, instance?.proxy ?? null)
    } catch {
      // 节点缺失（H5 端未渲染 / 测试环境）时退化为 0,0 原点，不阻断绘制
      layoutRect = null
    }
  }

  async function initCanvas(): Promise<void> {
    const next = await getLhCanvas2d(`#${canvasId}`, instance?.proxy ?? null)
    if (!next) {
      handle = null
      console.warn('[lh-ui/uniapp] lh-signature canvas 节点获取失败，签名画布不可用')
      return
    }
    handle = next
    redraw()
  }

  function scheduleRender(): void {
    if (renderPending) return
    renderPending = true
    nextTick(() => {
      renderPending = false
      if (!handle) {
        initCanvas()
      } else {
        redraw()
      }
    })
  }

  /**
   * 整体重绘：share core 的 redrawSnapshot 铺背景 / 辅助线 / 全部笔迹，
   * 橡皮擦笔走第二轮 destination-out 擦除（第一轮按普通笔迹绘制后擦除等于消除）。
   */
  function redraw(): void {
    if (!handle) return
    const ctx = handle.ctx as unknown as CanvasRenderingContext2D
    redrawSnapshot(ctx, handle.cssWidth, handle.cssHeight, snapshot, {
      lineWidth: props.lineWidth,
      color: resolveSignaturePenColor(props.penColor),
      backgroundColor: props.backgroundColor,
      guideline: props.guideline,
    })
    for (let i = 0; i < snapshot.strokes.length; i += 1) {
      if (!eraserFlags[i]) continue
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      drawStroke({ ctx, lineWidth: props.lineWidth }, snapshot.strokes[i])
      ctx.restore()
    }
  }

  /** 增量绘制一段（橡皮擦时切 destination-out 合成） */
  function drawSegment(prev: LhSignaturePoint, curr: LhSignaturePoint): void {
    if (!handle) return
    const ctx = handle.ctx as unknown as CanvasRenderingContext2D
    const color = props.eraser ? undefined : resolveSignaturePenColor(props.penColor)
    if (props.eraser) ctx.globalCompositeOperation = 'destination-out'
    drawSmoothSegment({ ctx, lineWidth: props.lineWidth, color }, prev, curr)
    if (props.eraser) ctx.globalCompositeOperation = 'source-over'
  }

  // ── 触控事件（H5 与 MP 均为 touch 事件，touches[0] 取坐标） ──────────
  function pointFromEvent(event: LhTouchEvent): LhSignaturePoint | null {
    const touch = event.touches?.[0]
    if (!touch) return null
    const layout = layoutRect ?? { left: 0, top: 0 }
    // ctx 已在 adapter 内按 dpr 缩放，绘制坐标用 CSS 逻辑像素，scale = 1
    return toSignaturePoint(touch.clientX, touch.clientY, layout.left, layout.top, 1)
  }

  async function onTouchStart(event: LhTouchEvent): Promise<void> {
    if (props.disabled) return
    // 首次落笔前刷新一次画布位置（处理页面滚动 / 布局变化后的偏移漂移）
    if (!layoutRect) await refreshLayout()
    if (!handle) await initCanvas()
    const point = pointFromEvent(event)
    if (!point) return
    drawing = true
    currentStroke = [point]
    emit('start', point)
  }

  function onTouchMove(event: LhTouchEvent): void {
    if (!drawing || props.disabled) return
    const point = pointFromEvent(event)
    if (!point) return
    const prev = currentStroke[currentStroke.length - 1]
    currentStroke.push(point)
    if (prev) drawSegment(prev, point)
    emit('signing', point)
  }

  function onTouchEnd(): void {
    if (!drawing) return
    drawing = false
    const points = currentStroke
    currentStroke = []
    if (points.length === 0) return
    snapshot = pushStroke(snapshot, { points })
    eraserFlags.push(props.eraser)
    // 单点轻点：增量段未触发，整笔重绘兜底画圆点
    if (points.length === 1 && handle) {
      const ctx = handle.ctx as unknown as CanvasRenderingContext2D
      ctx.save()
      if (props.eraser) ctx.globalCompositeOperation = 'destination-out'
      drawStroke(
        { ctx, lineWidth: props.lineWidth, color: resolveSignaturePenColor(props.penColor) },
        { points },
      )
      ctx.restore()
    }
    blank.value = isSnapshotEmpty(snapshot)
    emit('end')
  }

  // ── 命令式方法（defineExpose） ──────────────────────────────────────
  /**
   * 导出画布为 dataURL：canvas 节点带 toDataURL 时直接调用（H5 原生 canvas /
   * MP canvas 2d 节点均支持）；否则在 H5 用临时 canvas 重绘导出。
   */
  function toDataURL(type = 'image/png', quality?: number): string {
    if (handle?.canvas && typeof handle.canvas.toDataURL === 'function') {
      return handle.canvas.toDataURL(type, quality)
    }
    if (LH_IS_H5 && typeof document !== 'undefined' && handle) {
      const exportCanvas = document.createElement('canvas')
      const w = Math.round(handle.cssWidth * handle.dpr)
      const h = Math.round(handle.cssHeight * handle.dpr)
      exportCanvas.width = w
      exportCanvas.height = h
      const ctx = exportCanvas.getContext('2d')
      if (ctx) {
        ctx.scale(handle.dpr, handle.dpr)
        redrawSnapshot(ctx, handle.cssWidth, handle.cssHeight, snapshot, {
          lineWidth: props.lineWidth,
          color: resolveSignaturePenColor(props.penColor),
          backgroundColor: props.backgroundColor,
          guideline: props.guideline,
        })
        return exportCanvas.toDataURL(type, quality)
      }
    }
    return ''
  }

  /** 清空画布（快照 + 视图 + 空态） */
  function clear(): void {
    snapshot = { strokes: [] }
    eraserFlags.length = 0
    currentStroke = []
    drawing = false
    blank.value = true
    redraw()
  }

  /** 撤销上一笔（快照出栈 + 整体重绘） */
  function undo(): void {
    snapshot = undoStroke(snapshot)
    eraserFlags.pop()
    blank.value = isSnapshotEmpty(snapshot)
    redraw()
  }

  /** 画布是否为空（快照口径：无笔迹或全为空笔） */
  function isEmpty(): boolean {
    return blank.value
  }

  // ── 生命周期（createSelectorQuery 必须在 mounted 之后——getRect 同款红线） ──
  onMounted(() => {
    initCanvas()
    refreshLayout()
  })

  watch(
    () => [props.penColor, props.lineWidth, props.backgroundColor, props.guideline, props.eraser],
    () => scheduleRender(),
    { deep: true },
  )
  watch(
    () => props.height,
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
    ariaLabel,
    canvasStyle,
    blank,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    toDataURL,
    clear,
    undo,
    isEmpty,
  }
}
