import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhTabbarItem } from '@lh-ui/share/core/tabbar'

export type { LhTabbarItem } from '@lh-ui/share/core/tabbar'

/**
 * Tabbar 底部标签栏组件 Props（与 plus / 原生血脉同构）
 *
 * 契约由 share core 的 tabbar 纯函数决定（clampTabbarIndex /
 * formatTabbarBadge / getTabbarClassNames 等），本地只同构重声明字段
 * （defineProps 的类型解析不跨包，与 lh-qrcode 等同款）。
 *
 * 不集成路由（DEV-F1 先例）：切换只抛 select + update:modelValue，
 * 路由跳转由使用方在 select 回调里接管。
 */
export interface LhTabbarProps {
  /** 激活项下标（受控） */
  modelValue?: number
  /** 标签项列表 */
  items?: LhTabbarItem[]
  /** 固定底部（默认 true） */
  fixed?: boolean
  /** fixed 时占位防塌陷（默认 true） */
  placeholder?: boolean
  /** 底部安全区留白（默认 true，同 floating-panel 口径） */
  safeAreaInsetBottom?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhTabbarResolvedProps = LhTabbarProps & {
  fixed: boolean
  placeholder: boolean
  safeAreaInsetBottom: boolean
}
