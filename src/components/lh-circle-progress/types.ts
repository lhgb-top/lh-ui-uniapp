import type { LhCircleProgressFormatter, LhCircleProgressLinecap } from '@lh-ui/share/core/circle-progress'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhCircleProgressFormatter, LhCircleProgressLinecap } from '@lh-ui/share/core/circle-progress'

/**
 * CircleProgress 进度环组件 Props（与 plus / wxapp 同构）
 *
 * 平台差异（登记）：本端为 **canvas 2d 形态**——小程序模板不支持 SVG
 * （share circle-progress styles 的 SVG 形态面向 web 端），本端用
 * `<canvas type="2d">` + share core 的 drawCircleTrack / drawCircleArc
 * （canvas 2d 收口，web 与 MP 同构）绘制轨道圆与进度弧；文字用绝对定位
 * view 覆盖在 canvas 上（class lh-circle-progress__text）。
 *
 * 注：不直接 extends share core 的 LhCircleProgressProps——SFC 编译期
 * defineProps 的类型解析不跨包，契约字段在本地同构重声明（与
 * LhHighlightProps 等同仓组件一致）。
 */
export interface LhCircleProgressProps {
  /** 进度百分比 0-100（受控，超出自动钳制） */
  modelValue?: number
  /** 环尺寸 px（直径，canvas 画布宽高） */
  size?: number
  /** 描边宽度 px */
  strokeWidth?: number
  /** 进度色：单色字符串或渐变色数组（数组 ≥2 项作线性渐变端点） */
  color?: string | string[]
  /** 轨道色（未传走 lh-circle-track 令牌兜底色） */
  trackColor?: string
  /** 顺时针（默认 true） */
  clockwise?: boolean
  /** 起始角度（度，0 = 12 点钟方向，顺时针为正） */
  startAngle?: number
  /** 展示默认百分比文案（默认 slot 覆盖默认文案） */
  showText?: boolean
  /** 文案格式化（默认取整百分号） */
  format?: LhCircleProgressFormatter
  /** 描边端点形状（默认 round） */
  linecap?: LhCircleProgressLinecap
  /** 无障碍可达名称 */
  label?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhCircleProgressResolvedProps = LhCircleProgressProps & {
  modelValue: number
  size: number
  strokeWidth: number
  clockwise: boolean
  startAngle: number
  showText: boolean
  linecap: LhCircleProgressLinecap
}
