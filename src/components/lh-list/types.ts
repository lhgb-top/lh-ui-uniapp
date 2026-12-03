import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * List 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端滚动载体是组件自渲染的 scroll-view（scroll-y +
 * lower-threshold=offset + @scrolltolower），height prop 指定滚动容器高度
 * （不传则由使用方容器约束）；页面级滚动场景请使用页面 onReachBottom 自行
 * 驱动状态（组件受控工作），web 三端的「监听最近滚动容器」形态在本端不适用。
 */
export interface LhListProps {
  /** 加载中（使用方拉数据前置 true，完成后置 false） */
  loading?: boolean
  /** 没有更多（底部渲染「没有更多了」文案或 finished 插槽） */
  finished?: boolean
  /** 加载失败（底部渲染重试入口，点击回写 update:error 并重新触发 load） */
  error?: boolean
  /** 触底提前量 px（scroll-view 的 lower-threshold，默认 100） */
  offset?: number
  /** 挂载后立即检查内容是否不足一屏（不足即触发 load；默认 true） */
  immediateCheck?: boolean
  /** 滚动容器高度（scroll-view 的 height；不传由使用方容器约束） */
  height?: number | string
  /** 空态文案（finished 且无内容时渲染；不传则不渲染空态） */
  emptyText?: string
  /** 无障碍名称 */
  ariaLabel?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhListResolvedProps = LhListProps & {
  loading: boolean
  finished: boolean
  error: boolean
  offset: number
  immediateCheck: boolean
}
