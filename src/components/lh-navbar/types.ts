import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Navbar 顶部导航栏组件 Props（与 plus / 原生血脉同构）
 *
 * 契约由 share core 的 navbar 纯函数决定（resolveNavbarProps /
 * hasNavbarLeft / hasNavbarRight / getNavbarClassNames / getNavbarAria），
 * 本地只同构重声明字段（defineProps 的类型解析不跨包，与 lh-qrcode 等同款）。
 *
 * 【uni-app 差异】无平台特化字段：fixed/placeholder 的几何全部落在
 * share styles（.lh-navbar--fixed / .lh-navbar__placeholder），两端共用。
 */
export interface LhNavbarProps {
  /** 中间标题 */
  title?: string
  /** 左侧按钮文字（与 leftIcon 可同显） */
  leftText?: string
  /** 左侧图标名 */
  leftIcon?: string
  /** 右侧按钮文字（与 rightIcon 可同显） */
  rightText?: string
  /** 右侧图标名 */
  rightIcon?: string
  /** 底部分隔线（默认 true，对齐原生 navbar 令牌） */
  bordered?: boolean
  /** 固定顶部 */
  fixed?: boolean
  /** fixed 时占位防塌陷（默认同 fixed） */
  placeholder?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/**
 * withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空）。
 * placeholder 例外：默认值随 fixed（core resolveNavbarProps 契约），
 * SFC 里显式给 undefined，归一由 useLhNavbar 内部完成。
 */
export type LhNavbarResolvedProps = LhNavbarProps & {
  bordered: boolean
  fixed: boolean
}
