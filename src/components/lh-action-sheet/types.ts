import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhActionSheetItem } from '@lh-ui/share/core/action-sheet'

export type { LhActionSheetItem } from '@lh-ui/share/core/action-sheet'

/**
 * ActionSheet 动作面板组件 Props（与 plus / 原生血脉同构）
 *
 * 契约由 share core 的 action-sheet 纯函数决定（groupActionSheetItems /
 * canCloseActionSheet / getActionSheetClassNames 等），本地只同构重声明字段。
 *
 * 【uni-app 差异】显隐与弹层栈复用本仓 overlay 体系（同 dialog）：
 * lh-root-portal 承载 + useLhOverlayStack 栈顶判定 + useLhZIndex 分配层级；
 * 进出动画用 setTimeout 对齐 SCSS transition 时长（MP 端 transitionend 不可靠）。
 */
export interface LhActionSheetProps {
  /** 显隐（受控） */
  modelValue?: boolean
  /** 动作项列表 */
  items?: LhActionSheetItem[]
  /** 顶部标题 */
  title?: string
  /** 取消按钮文案（空串隐藏；未传取语言包） */
  cancelText?: string
  /** 点遮罩关闭（默认 true） */
  closeOnClickMask?: boolean
  /** 底部安全区留白（默认 true） */
  safeAreaInsetBottom?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhActionSheetResolvedProps = LhActionSheetProps & {
  modelValue: boolean
  closeOnClickMask: boolean
  safeAreaInsetBottom: boolean
}
