import type { LhFloatingPanelAnchor } from '@lh-ui/share/core/floating-panel'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhFloatingPanelAnchor, LhFloatingPanelAnchors } from '@lh-ui/share/core/floating-panel'

/**
 * FloatingPanel 悬浮面板组件 Props（与 plus / wxapp 同构）
 *
 * 视口高度取端侧适配（uni.getSystemInfoSync().windowHeight / H5 innerHeight，
 * 经 src/adapter/platform 收口，组件层不直接调 uni API）；锚点几何
 * （百分比换算 / 最近锚点 / 吸附判定 / 拖拽钳制）全部消费 share core 纯函数。
 */
export interface LhFloatingPanelProps {
  /** 吸附高度数组（数值 px 或 '百分比' 字符串；默认 [60, '40%']） */
  anchors?: LhFloatingPanelAnchor[]
  /** 当前吸附档位下标（受控；不传为非受控内部状态） */
  modelValue?: number
  /** 内容区可拖拽（默认 true；false 时仅头部拖拽） */
  contentDraggable?: boolean
  /** 底部安全区留白（默认 true） */
  safeAreaInsetBottom?: boolean
  /** 禁用拖拽 */
  disabled?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhFloatingPanelResolvedProps = LhFloatingPanelProps & {
  contentDraggable: boolean
  safeAreaInsetBottom: boolean
  disabled: boolean
}
