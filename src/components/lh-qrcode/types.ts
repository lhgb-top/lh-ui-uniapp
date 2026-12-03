import type { LhQrcodeEccLevel } from '@lh-ui/share/core/qrcode'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhQrcodeEccLevel } from '@lh-ui/share/core/qrcode'

/**
 * Qrcode 二维码组件 Props（与 plus / wxapp 同构）
 *
 * 平台差异（登记）：本端为 **canvas 2d 形态**——小程序模板不支持 SVG
 * （share qrcode styles 的 SVG 形态面向 web 端），本端用
 * `<canvas type="2d">` + share core 的 encodeQrcode（自研纯 JS 编码器）
 * 与 drawQrcodeToCanvas（canvas 2d 收口，web 与 MP 同构）绘制二维码。
 *
 * 注：不直接 extends share core 的 LhQrcodeProps——SFC 编译期
 * defineProps 的类型解析不跨包，契约字段在本地同构重声明（与
 * LhCircleProgressProps 等同仓组件一致）。
 */
export interface LhQrcodeProps {
  /** 编码文本（UTF-8，支持中文；空字符串为空态，清空画布） */
  value?: string
  /** 纠错级别（默认 M） */
  level?: LhQrcodeEccLevel
  /** 版本 1-40（0 = 自动选最小可容纳版本） */
  version?: number
  /** 静默区模块数（默认 4，spec 最小值） */
  margin?: number
  /** 前景色（模块色，未传走令牌兜底色） */
  color?: string
  /** 背景色（未传走令牌兜底色） */
  bgColor?: string
  /** 尺寸 px（canvas 画布宽高，默认 120） */
  size?: number
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhQrcodeResolvedProps = LhQrcodeProps & {
  value: string
  level: LhQrcodeEccLevel
  version: number
  margin: number
  size: number
}
