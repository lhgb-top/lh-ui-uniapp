import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * IndexBar 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端滚动载体是组件自渲染的 scroll-view（scroll-into-view
 * 锚点定位 + scroll 事件驱动 scroll-spy）；锚点度量 H5 走同步 DOM API、
 * MP 走 createSelectorQuery（getLhRect adapter）。
 */
export interface LhIndexBarProps {
  /** 索引项数组（未传默认 A-Z 26 项；空数组渲染无侧栏） */
  indexList?: string[]
  /** 锚点分组头吸顶（本端 scroll-view 内 sticky 降级登记：MP 无 sticky 语义） */
  sticky?: boolean
  /** 吸顶偏移 px（导航栏占位用） */
  stickyOffsetTop?: number
  /** 激活索引高亮色（未传取 indexBar.highlightColor 令牌） */
  highlightColor?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhIndexBarResolvedProps = LhIndexBarProps & {
  sticky: boolean
  stickyOffsetTop: number
}

/** IndexBarGroup Props（锚点分组） */
export interface LhIndexBarGroupProps {
  /** 分组索引键（如 A） */
  index: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** IndexBarItem Props（分组内普通条目） */
export interface LhIndexBarItemProps {
  /** 禁用（降低对比度） */
  disabled?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** 父级向子件注入的上下文（对齐 plus 的 provide/inject） */
export interface LhIndexBarContext {
  /** 激活索引（空串表示无激活） */
  active: string
  /** 激活高亮色（空串表示取令牌） */
  highlightColor: string
  /** 锚点 id 生成（实例隔离，scroll-into-view 入参） */
  anchorId: (index: string) => string
}

/** 注入键（对齐 plus 的 LH_INDEX_BAR_ACTIVE_KEY） */
export const LH_INDEX_BAR_KEY = 'lhIndexBarContext'
