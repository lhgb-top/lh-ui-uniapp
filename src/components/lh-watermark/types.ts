import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Watermark 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端统一 **CSS 网格平铺** 形态——H5 与各小程序端均
 * 不依赖 canvas tile（uni.canvasToTempFilePath 异步链重且端差异大），
 * 改由 view 网格单元 + transform rotate 平铺；平铺位置换算走 share core
 * 的 layoutWatermarkCells 纯函数。
 */
export interface LhWatermarkProps {
  /** 水印文字（多行以 \n 分隔）；image 未传时生效 */
  content?: string
  /** 水印图片地址；传入时优先于 content */
  image?: string
  /** 整体不透明度（0-1，默认 0.15） */
  opacity?: number
  /** 单元 tile 旋转角度（度，默认 -22） */
  rotate?: number
  /** 水平间距 px（默认 100） */
  gapX?: number
  /** 垂直间距 px（未传取 gapX） */
  gapY?: number
  /** 文字字号 px（未传取 watermark.fontSize 令牌） */
  fontSize?: number
  /** 文字颜色（未传取 color.text.primary 令牌） */
  fontColor?: string
  /** 水印层层级（未传取 zIndex.normal） */
  zIndex?: number
  /** true 全屏覆盖；false 绝对定位于最近定位父级 */
  fullscreen?: boolean
  /** 关闭水印（不渲染水印层） */
  disabled?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhWatermarkResolvedProps = LhWatermarkProps & {
  opacity: number
  rotate: number
  gapX: number
  fullscreen: boolean
  disabled: boolean
}

/** 网格平铺单元（wxml 列表绑定） */
export interface LhWatermarkCell {
  /** 唯一键（行-列） */
  key: string
  /** 内联定位样式（left/top + 尺寸） */
  cellStyle: string
}
