import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Ellipsis 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端不引入额外差异——end 位置走 `-webkit-line-clamp`
 * CSS 变量（各小程序引擎均支持），middle 位置走 share core 的
 * `truncateMiddle` JS 截断；文本载体用 `text` 节点（uni-app 的 inline
 * 文本节点），action 用 `text` + `hover-class` 触底。
 */
export interface LhEllipsisProps {
  /** 文本内容 */
  content?: string
  /** 折叠时可见行数（>= 1；非法值归一为 1） */
  rows?: number
  /** 渲染展开 / 收起 action */
  expandable?: boolean
  /** 展开态（受控；不传则内部自管） */
  expanded?: boolean
  /** action 文案（未传走 i18n ellipsis.expand / collapse） */
  actionText?: string
  /** 截断位置：end 走 CSS line-clamp；middle 走单行 JS 截断 */
  position?: 'end' | 'middle'
  /** 无障碍标签（未传取内容前 40 字摘要） */
  ellipsisLabel?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（运行时保证非空） */
export type LhEllipsisResolvedProps = LhEllipsisProps & {
  rows: number
  expandable: boolean
  position: 'end' | 'middle'
}

/** 事件定义（uni-app emits 驼峰命名，模板侧转发为组件事件） */
export interface LhEllipsisEmits {
  /** 展开态回写（v-model:expanded） */
  'update:expanded': (expanded: boolean) => void
  /** 展开态变化 */
  change: (expanded: boolean) => void
  /** action 点击（与 change 同时触发） */
  clickAction: () => void
}
