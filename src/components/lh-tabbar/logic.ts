import { computed } from 'vue'
import {
  clampTabbarIndex,
  formatTabbarBadge,
  getTabbarClassNames,
  getTabbarItemAria,
  getTabbarItemClassNames,
  normalizeTabbarItems,
  resolveTabbarProps,
  tabbarPlaceholderHeight,
} from '@lh-ui/share/core/tabbar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhEmitFn } from '@/types/emit'
import type { LhTabbarResolvedProps } from './types'

/** share styles 的 .lh-tabbar 高度令牌字面量（占位节点同高，防塌陷） */
export const LH_TABBAR_HEIGHT = 50

/**
 * Tabbar 底部标签栏胶水层：share/core/tabbar 纯函数组合
 *
 * 视图状态（激活钳制 / 角标格式化 / 类名 / 无障碍标签）全部为纯 computed；
 * 切换语义只抛 select + update:modelValue（受控模式，不集成路由）。
 * 占位复用 navbar 同款包裹结构：fixed + placeholder 时外层撑 50px。
 */
export function useLhTabbar(
  props: LhTabbarResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'select'>,
) {
  const resolved = computed(() => resolveTabbarProps(props))

  /** items 安全获取（过滤 null/undefined 项） */
  const items = computed(() => normalizeTabbarItems(props.items))

  /** 激活下标（越界 / 负值 / 非整数归零；空列表归零，core 契约） */
  const activeIndex = computed(() => clampTabbarIndex(props.modelValue, items.value.length))

  /** 根类名：lh-tabbar + --fixed + --safe-area */
  const tabbarClasses = computed(() =>
    getTabbarClassNames({
      fixed: resolved.value.fixed,
      safeAreaInsetBottom: resolved.value.safeAreaInsetBottom,
    }),
  )

  /** fixed + placeholder 时占位（core 纯函数换算，高度 0 → 不占位） */
  const needPlaceholder = computed(
    () =>
      tabbarPlaceholderHeight(resolved.value.fixed, resolved.value.placeholder, LH_TABBAR_HEIGHT) >
      0,
  )

  /** 占位包裹类名（同 navbar 结构：占位时外层 .lh-tabbar__placeholder） */
  const outerClasses = computed(() => (needPlaceholder.value ? ['lh-tabbar__placeholder'] : []))

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 项级类名 */
  function itemClasses(index: number) {
    const item = items.value[index]
    return getTabbarItemClassNames({
      active: index === activeIndex.value,
      disabled: item?.disabled === true,
    })
  }

  /** 项级无障碍标签：默认「{text}，第 {n} 项」；激活项追加「当前」（core 契约） */
  function itemAria(index: number) {
    const item = items.value[index]
    if (!item) return ''
    return getTabbarItemAria(item, index, index === activeIndex.value)
  }

  /** 项是否激活（模板 aria-selected 摊开绑定用） */
  function itemActive(index: number) {
    return index === activeIndex.value
  }

  /** 角标格式化结果：'dot' 画圆点、数字串画角标、'' 不渲染 */
  function badgeText(index: number) {
    const item = items.value[index]
    if (!item) return ''
    return formatTabbarBadge(item.badge, item.dot)
  }

  /** 图标名：激活态优先 activeIcon，不传回退 icon */
  function iconName(index: number) {
    const item = items.value[index]
    if (!item) return undefined
    const active = index === activeIndex.value
    return active ? item.activeIcon || item.icon : item.icon
  }

  /** 项是否有图标（无图标项只渲染文案） */
  function hasIcon(index: number) {
    const item = items.value[index]
    return item?.icon != null || item?.activeIcon != null
  }

  function handleItemClick(index: number) {
    const item = items.value[index]
    if (!item || item.disabled === true) return
    if (index === activeIndex.value) return
    emit('update:modelValue', index)
    emit('select', index, item)
  }

  return {
    items,
    activeIndex,
    outerClasses,
    tabbarClasses,
    sxStyle,
    itemClasses,
    itemAria,
    itemActive,
    badgeText,
    iconName,
    hasIcon,
    handleItemClick,
  }
}
