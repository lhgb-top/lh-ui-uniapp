import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import {
  canCloseActionSheet,
  getActionSheetAria,
  getActionSheetClassNames,
  getActionSheetItemClassNames,
  groupActionSheetItems,
  isActionSheetItemEnabled,
  normalizeActionSheetItems,
  resolveActionSheetProps,
  showActionSheetCancel,
} from '@lh-ui/share/core/action-sheet'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhZIndex, useLhOverlayStack } from '@/composables'
import { lhlocale } from '@/adapter/locale'
import type { LhEmitFn } from '@/types/emit'
import type { LhActionSheetItem } from '@lh-ui/share/core/action-sheet'
import type { LhActionSheetResolvedProps } from './types'

/** 带原始下标的动作项（分组后仍需抛出全局 index，供 select 回调定位） */
export interface LhActionSheetIndexedItem {
  item: LhActionSheetItem
  index: number
}

/**
 * ActionSheet 动作面板胶水层：share/core/action-sheet 纯函数组合
 *
 * 【overlay 复用（同 dialog）】
 * - 显隐内部维护 visible 状态 + modelValue 双向同步；
 * - 弹层栈注册 / 退栈（register / unregister / isTopmost），
 *   遮罩点击只关栈顶，防止越层关闭；
 * - 层级由 useLhZIndex 分配（zIndex.value），遮罩取 zIndex - 1；
 * - 进出动画用 setTimeout 对齐 share SCSS 的 transition 时长
 *   （MP 端 transitionend 不可靠，踩坑 6 同款）。
 *
 * items 分组由 core 的 groupActionSheetItems 完成（按相邻 group key 划分），
 * select 抛 (item, index) —— index 是归一化列表内的全局下标。
 */
export function useLhActionSheet(
  props: LhActionSheetResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'select' | 'cancel'>,
) {
  const { nextZIndex } = useLhZIndex()
  const { register, unregister, isTopmost } = useLhOverlayStack()

  const resolved = computed(() => resolveActionSheetProps(props))

  // 初值跟随 modelValue：挂载时 modelValue=true 不会触发 watch，需自行 open（同 dialog）
  const visible = ref(props.modelValue ?? false)
  const closing = ref(false)
  const zIndex = ref(nextZIndex())

  /** 进/退场动画时长（share SCSS transition-duration-base 0.3s，setTimeout 对齐） */
  const TRANSITION_MS = 300

  /** items 安全获取（core 契约：过滤 null/undefined 项） */
  const rawItems = computed(() => normalizeActionSheetItems(props.items))

  /**
   * 按相邻 group 划分为二维组（core 契约：组间分隔线由渲染层画）。
   * 分组吃 core 的 groupActionSheetItems，再按组内顺序还原全局下标
   * （组内顺序与归一化列表一一对应，游标累积），供 select 抛全局 index。
   */
  const groups = computed<LhActionSheetIndexedItem[][]>(() => {
    const result: LhActionSheetIndexedItem[][] = []
    let cursor = 0
    for (const group of groupActionSheetItems(rawItems.value)) {
      result.push(group.map((item) => ({ item, index: cursor++ })))
    }
    return result
  })

  /** 根类名：lh-action-sheet + --visible + --safe-area */
  const actionSheetClasses = computed(() =>
    getActionSheetClassNames({
      visible: visible.value && !closing.value,
      safeAreaInsetBottom: resolved.value.safeAreaInsetBottom,
    }),
  )

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 遮罩样式：全屏 fixed，层级比面板低一档（同 dialog 的 z-index 分配口径） */
  const overlayStyle = computed<CSSProperties>(() => ({
    position: 'fixed',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    zIndex: String(zIndex.value - 1),
    backgroundColor: 'rgba(26, 26, 26, 0.4)',
  }))

  /** 面板样式：sx 布局 + 栈内层级（覆盖 share scss 的静态 z-index 1150） */
  const panelStyle = computed<CSSProperties>(() => ({
    ...sxStyle.value,
    zIndex: String(zIndex.value),
  }))

  /** 无障碍标签：面板标题优先，无标题回退固定标识（core 契约） */
  const ariaLabel = computed(() => getActionSheetAria(props.title))

  /** 取消按钮文案：显式传值优先（空串=隐藏），未传取语言包 dialog.cancel */
  const cancelTextLabel = computed(() => {
    void lhlocale.version.value
    return props.cancelText ?? lhlocale.t('dialog.cancel', '取消')
  })

  /** 取消按钮是否渲染：cancelText='' 隐藏，否则渲染（core 契约） */
  const showCancel = computed(() => showActionSheetCancel(props.cancelText))

  /** 项级类名 */
  function itemClasses(entry: LhActionSheetIndexedItem) {
    return getActionSheetItemClassNames(entry.item)
  }

  /** 自定义文字色（danger 由类名接管，其他具体色值落到 name 内联样式） */
  function itemNameStyle(entry: LhActionSheetIndexedItem) {
    const color = entry.item.color
    if (!color || color === 'danger') return {}
    return { color }
  }

  function open() {
    if (visible.value) return
    zIndex.value = nextZIndex()
    register()
    visible.value = true
    closing.value = false
    emit('update:modelValue', true)
  }

  /** 关闭退场的定时器：卸载时清理，避免组件销毁后还向父组件发射事件（同 dialog） */
  let closeTimer: ReturnType<typeof setTimeout> | undefined
  let unmounted = false

  function close(options?: { interactive?: boolean }) {
    if (!visible.value || closing.value) return
    if (options?.interactive && !isTopmost()) return
    closing.value = true
    closeTimer = setTimeout(() => {
      if (unmounted) return
      visible.value = false
      closing.value = false
      unregister()
      emit('update:modelValue', false)
    }, TRANSITION_MS)
  }

  function handleMaskClick() {
    if (!canCloseActionSheet({ closeOnClickMask: props.closeOnClickMask }, 'maskClick')) return
    close({ interactive: true })
  }

  function handleItemClick(entry: LhActionSheetIndexedItem) {
    if (!isActionSheetItemEnabled(entry.item)) return
    emit('select', entry.item, entry.index)
    close()
  }

  function handleCancel() {
    emit('cancel')
    close()
  }

  // modelValue 双向同步（外部 v-model 控制打开/关闭）
  watch(
    () => props.modelValue,
    (value) => {
      if (value && !visible.value) open()
      else if (!value && visible.value) close()
    },
  )

  onMounted(() => {
    // 初始 modelValue=true：watch 不会触发，补上弹层栈注册（同 dialog）
    if (!visible.value) return
    register()
  })

  onBeforeUnmount(() => {
    unmounted = true
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer)
      closeTimer = undefined
    }
    unregister()
  })

  return {
    visible,
    zIndex,
    groups,
    actionSheetClasses,
    overlayStyle,
    panelStyle,
    ariaLabel,
    cancelTextLabel,
    showCancel,
    itemClasses,
    itemNameStyle,
    open,
    close,
    handleMaskClick,
    handleItemClick,
    handleCancel,
  }
}
