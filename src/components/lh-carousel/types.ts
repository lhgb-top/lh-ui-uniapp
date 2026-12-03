import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Carousel 组件 Props（与 plus 同构；原生 swiper 封装形态）
 *
 * 平台差异（登记）：
 * - 页内容：web 三端是「默认插槽多子 + item 作用域插槽」形态；本端（含 H5）
 *   一律走 items 数据驱动 + item 作用域插槽——小程序运行时拿不到插槽子节点清单，
 *   无法按页拆分 swiper-item，数据驱动是全端唯一可靠形态。
 * - showArrow：web 桌面端左右箭头形态，本端不渲染（仅保留契约位，登记降级）。
 * - autoplay：与 plus 同为间隔 ms（0 / 不传 = 不自动），映射到 swiper 的
 *   autoplay / interval 两个 prop。
 */
export interface LhCarouselProps {
  /** 当前页序号（受控 v-model；不传则非受控自走） */
  modelValue?: number
  /** 页数据源（每项一页，配合 item 作用域插槽渲染内容） */
  items?: unknown[]
  /** 自动轮播间隔 ms（0 / 不传 = 不自动） */
  autoplay?: number
  /** 循环回绕（映射 swiper 的 circular） */
  loop?: boolean
  /** 指示器形态：dots 圆点 / none 不渲染 */
  indicator?: 'dots' | 'none'
  /** 指示器位置：bottom 文档流 / overlay 叠加内容上 */
  indicatorPosition?: 'bottom' | 'overlay'
  /** 高度 px（默认 200） */
  height?: number
  /** 显示左右箭头（web 桌面端形态；本端不渲染，仅保留契约位） */
  showArrow?: boolean
  /** 禁用（灰化并停用自动轮播与手势） */
  disabled?: boolean
  /** 无障碍名称（未传取页码播报文案） */
  ariaLabel?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhCarouselResolvedProps = LhCarouselProps & {
  loop: boolean
  indicator: 'dots' | 'none'
  indicatorPosition: 'bottom' | 'overlay'
  height: number
  showArrow: boolean
  disabled: boolean
}
