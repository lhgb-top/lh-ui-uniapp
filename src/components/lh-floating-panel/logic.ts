import { computed, onMounted, ref } from 'vue'
import {
  anchorHeightAt,
  computeDragHeight,
  getContentDraggableClass,
  getFloatingPanelAria,
  getFloatingPanelClassNames,
  normalizeAnchors,
  resolveSnapIndex,
} from '@lh-ui/share/core/floating-panel'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getLhWindowInfo } from '@/adapter/platform'
import type { LhEmitFn } from '@/types/emit'
import type { LhFloatingPanelResolvedProps } from './types'

/**
 * FloatingPanel 悬浮面板胶水层：share/core/floating-panel 纯函数组合
 *
 * 视图：fixed 底部面板（根节点承载 fixed 定位，见 share styles/floating-panel），
 * 高度由内联 style 承载（吸附档位的 px），过渡由 CSS 驱动、拖拽中叠加
 * `--dragging` 修饰关闭过渡实现跟手。
 *
 * 交互：头部 touch 拖拽（contentDraggable 时内容区同款）→ computeDragHeight
 * 跟手换算（startY 与当前 Y 的差值加到起始高度，方向向下收低、向上升高）→
 * 松手 resolveSnapIndex 最近锚点吸附 → emit update:modelValue / change /
 * heightChange。受控优先：modelValue 传值时档位以 props 为准。
 *
 * 视口高度经 src/adapter/platform 的 getLhWindowInfo 取（H5 innerHeight /
 * MP uni.getWindowInfo().windowHeight），组件层零 uni API。
 */
export { LH_FLOATING_PANEL_DEFAULTS } from '@lh-ui/share/core/floating-panel'

/** 触控事件最小形态（H5 TouchEvent 与 MP 事件对象共用，VTU 触发器同口径） */
type LhTouchEvent = TouchEvent | { touches: Array<{ clientY: number }> }

export function useLhFloatingPanel(
  props: LhFloatingPanelResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'change' | 'heightChange'>,
) {
  /** 视口高度（setup 时取一次，挂载后刷新一次，锚点百分比换算基准） */
  const viewportHeight = ref(getLhWindowInfo().height)

  /** 锚点归一（百分比换算 px + 升序去重，空列表回退默认） */
  const anchors = computed(() => normalizeAnchors(props.anchors, viewportHeight.value))

  /** 是否受控（modelValue 传数字即受控） */
  const isControlled = computed(() => typeof props.modelValue === 'number')

  /** 档位下标钳制到锚点区间 */
  function clampIndex(index: number): number {
    const max = Math.max(anchors.value.px.length - 1, 0)
    return Math.min(Math.max(index, 0), max)
  }

  /** 非受控内部档位 */
  const innerIndex = ref(clampIndex(props.modelValue ?? 0))

  /** 当前档位（受控优先） */
  const currentIndex = computed(() =>
    isControlled.value ? clampIndex(props.modelValue as number) : innerIndex.value,
  )

  /** 拖拽中 */
  const dragging = ref(false)
  /** 拖拽中的跟手高度（dragging 时替代锚点高度） */
  const dragHeight = ref(0)

  /** 面板高度（拖拽中跟手，否则取当前档位锚点高度） */
  const panelHeight = computed(() =>
    dragging.value
      ? dragHeight.value
      : anchorHeightAt(currentIndex.value, anchors.value.px),
  )

  /** 根类名：lh-floating-panel + 禁用 / 可拖内容 / 拖拽中 / 安全区修饰 */
  const rootClasses = computed(() => [
    ...getFloatingPanelClassNames({ disabled: props.disabled }),
    getContentDraggableClass(props.contentDraggable),
    ...(dragging.value ? ['lh-floating-panel--dragging'] : []),
    ...(props.safeAreaInsetBottom ? ['lh-floating-panel--safe-area'] : []),
  ])

  /** sx 快速布局 */
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 面板高度内联样式（承载吸附档位的 px，过渡由 CSS 驱动） */
  const panelStyle = computed(() => ({ height: `${panelHeight.value}px` }))

  /** 无障碍标签（share core 的 getFloatingPanelAria 兜底「悬浮面板 第 i/N 档」） */
  const ariaLabel = computed(() =>
    getFloatingPanelAria(undefined, currentIndex.value, anchors.value.px.length),
  )

  // ── 拖拽状态（非响应式，事件处理内部使用） ──────────────────────────
  let startY = 0
  let startHeight = 0

  function startDrag(event: LhTouchEvent, fromContent: boolean): void {
    if (props.disabled) return
    if (fromContent && !props.contentDraggable) return
    const touch = event.touches?.[0]
    if (!touch) return
    startY = touch.clientY
    startHeight = panelHeight.value
    dragging.value = true
  }

  function onTouchMove(event: LhTouchEvent): void {
    if (!dragging.value || props.disabled) return
    const touch = event.touches?.[0]
    if (!touch) return
    dragHeight.value = computeDragHeight(startHeight, startY, touch.clientY, anchors.value.px)
    emit('heightChange', dragHeight.value)
  }

  function onTouchEnd(): void {
    if (!dragging.value) return
    dragging.value = false
    const next = resolveSnapIndex(dragHeight.value, anchors.value.px)
    innerIndex.value = next
    const height = anchorHeightAt(next, anchors.value.px)
    emit('update:modelValue', next)
    emit('change', next)
    emit('heightChange', height)
  }

  /** 头部落手（始终可拖，除非 disabled） */
  function onHeaderTouchStart(event: LhTouchEvent): void {
    startDrag(event, false)
  }

  /** 内容区落手（仅 contentDraggable 时接管拖拽，内容滚动仍由滚动容器承载） */
  function onContentTouchStart(event: LhTouchEvent): void {
    startDrag(event, true)
  }

  onMounted(() => {
    // 挂载后刷新视口高度（setup 期 jsdom / MP 首帧取值可能滞后）
    viewportHeight.value = getLhWindowInfo().height
  })

  return {
    anchors,
    currentIndex,
    panelHeight,
    rootClasses,
    sxStyle,
    panelStyle,
    ariaLabel,
    onHeaderTouchStart,
    onContentTouchStart,
    onTouchMove,
    onTouchEnd,
  }
}
