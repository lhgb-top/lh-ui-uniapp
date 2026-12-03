import type { LhBarcodeType } from '@lh-ui/share/core/barcode'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhBarcodeType } from '@lh-ui/share/core/barcode'

/**
 * Barcode 条形码组件 Props（与 plus / 原生血脉同构）
 *
 * 契约由 share core 的 barcode 纯函数决定（encodeBarcode /
 * canEncodeCode128 / canEncodeEan13 / barcodeToSvgPath /
 * drawBarcodeToCanvas / countBarcodeDarkModules），本地只同构重声明字段。
 *
 * 【uni-app 差异】小程序模板不支持 SVG，本端为 **canvas 2d 形态**
 * （与 lh-qrcode 同一消费模式：SelectorQuery .node() + dpr + ctx.scale，
 * H5 端经 src/adapter/canvas 的 getLhCanvas2d 取节点）。
 */
export interface LhBarcodeProps {
  /** 编码内容（EAN13 为 12 或 13 位数字，12 位自动补校验位、13 位校验不通过抛错） */
  value?: string
  /** 编码制式（默认 CODE128） */
  type?: LhBarcodeType
  /** 条高（px，默认 64） */
  height?: number
  /** 左右静区（模块数，默认 10） */
  margin?: number
  /** 前景色（条；未传走令牌字面量兜底色，canvas 不能消费 var()） */
  color?: string
  /** 背景色（空白；未传走令牌字面量兜底色） */
  bgColor?: string
  /** 底部可读数字（默认 false） */
  showText?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhBarcodeResolvedProps = LhBarcodeProps & {
  value: string
  type: LhBarcodeType
  height: number
  margin: number
  showText: boolean
}
