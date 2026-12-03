import { computed, useSlots } from 'vue'
import {
  getNavbarAria,
  getNavbarClassNames,
  hasNavbarLeft,
  hasNavbarRight,
  resolveNavbarProps,
} from '@lh-ui/share/core/navbar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { lhlocale } from '@/adapter/locale'
import type { LhEmitFn } from '@/types/emit'
import type { LhNavbarProps } from './types'

/**
 * Navbar 顶部导航栏胶水层：share/core/navbar 纯函数组合
 *
 * 视图状态（存在性 / 类名 / 无障碍标签）全部为纯 computed；
 * 点击语义只抛 left-click / right-click，不做路由（路由由使用方接管，
 * 与 tabbar 的 select 同款「不集成路由」口径）。
 *
 * 【槽位共存】left/right/title 具名插槽与 props 文案/图标共存：
 * 插槽存在时整个区域交给插槽，props 按钮不再渲染（存在性判定带上插槽，
 * 与 lh-alert 的 slots.title 判定同款写法）。图标按钮的无障碍名称走
 * 语言包 ariaLabels.back（图标本身无文字可读）。
 */
export function useLhNavbar(props: LhNavbarProps, emit: LhEmitFn<'left-click' | 'right-click'>) {
  const slots = useSlots()

  const resolved = computed(() => resolveNavbarProps(props))

  /** fixed 时是否需要占位节点（placeholder 默认跟随 fixed，与 core 口径一致） */
  const needPlaceholder = computed(() => resolved.value.fixed && resolved.value.placeholder)

  /**
   * 外层包裹类名：需要占位时是 .lh-navbar__placeholder（在文档流中撑开
   * 44px 高度，内部 fixed 导航栏悬浮其上）；否则为无类名包裹（零视觉影响，
   * fixed 元素相对视口定位，包裹层不引入额外样式）。
   */
  const outerClasses = computed(() => (needPlaceholder.value ? ['lh-navbar__placeholder'] : []))

  /** 导航栏本体类名：lh-navbar + --fixed / --borderless 修饰 */
  const navbarClasses = computed(() =>
    getNavbarClassNames({
      fixed: resolved.value.fixed,
      bordered: resolved.value.bordered,
    }),
  )

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 无障碍标签：nav role 的语义标签，自定义优先（core 契约） */
  const ariaLabel = computed(() => getNavbarAria())

  // ── 左右区域存在性（props 与插槽任一存在即渲染） ─────────────────
  const hasLeft = computed(() => hasNavbarLeft(props) || slots.left != null)
  const hasRight = computed(() => hasNavbarRight(props) || slots.right != null)

  /** 左侧按钮无障碍名称：有文字读文字，纯图标读语言包「返回」 */
  const leftAriaLabel = computed(() => {
    void lhlocale.version.value
    if (props.leftText) return props.leftText
    if (props.leftIcon) return lhlocale.t('ariaLabels.back', '返回')
    return ''
  })

  /** 右侧按钮无障碍名称：有文字读文字，纯图标读通用操作标识 */
  const rightAriaLabel = computed(() => {
    void lhlocale.version.value
    if (props.rightText) return props.rightText
    if (props.rightIcon) return lhlocale.t('ariaLabels.actionSheet', '操作')
    return ''
  })

  function handleLeftClick() {
    emit('left-click')
  }

  function handleRightClick() {
    emit('right-click')
  }

  return {
    needPlaceholder,
    outerClasses,
    navbarClasses,
    sxStyle,
    ariaLabel,
    hasLeft,
    hasRight,
    leftAriaLabel,
    rightAriaLabel,
    handleLeftClick,
    handleRightClick,
  }
}
