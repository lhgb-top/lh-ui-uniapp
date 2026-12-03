import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * PullRefresh 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端滚动载体是组件自渲染的 scroll-view（refresher-enabled
 * 系列 prop，不手写手势）；alipay 端无 refresher，降级为页面级
 * onPullDownRefresh（登记页面级用法）。
 */
export interface LhPullRefreshProps {
  /** 刷新中（受控，v-model）：使用方拉到数据完成后置 false 结束刷新 */
  modelValue?: boolean
  /** 头部高度 / 触发阈值 px（默认 50） */
  headHeight?: number
  /** 下拉提示文案（未传走语言包 pullRefresh.pulling） */
  pullingText?: string
  /** 释放提示文案（未传走语言包 pullRefresh.loosing） */
  loosingText?: string
  /** 刷新中提示文案（未传走语言包 pullRefresh.loading） */
  loadingText?: string
  /** 成功提示文案（未传走语言包 pullRefresh.success） */
  successText?: string
  /** 禁用下拉 */
  disabled?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhPullRefreshResolvedProps = LhPullRefreshProps & {
  headHeight: number
  disabled: boolean
}
