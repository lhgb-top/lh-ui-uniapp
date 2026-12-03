import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * ImagePreview 图片预览组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端为 **原生 API 薄壳**——三小程序端降级为
 * `uni.previewImage`（缩放与滑动免费获得），组件本身不渲染遮罩；
 * H5 端 uni.previewImage 由 uni 运行时实现同构浮层（本仓不自绘弹层）。
 * 组件只渲染 default slot 作为触发器包裹，open() / close() 为命令式开关。
 *
 * `showIndex` / `swipeDuration` / `closeOnPressOverlay` / `showClose` /
 * `minZoom` / `maxZoom` 为 API 面占位：原生预览的指示 / 滑动 / 缩放 /
 * 关闭交互由平台提供，本端不消费（登记为不生效）。
 *
 * 注：不直接 extends share core 的 LhImagePreviewProps——SFC 编译期
 * defineProps 的类型解析不跨包，契约字段在本地同构重声明（与
 * LhHighlightProps 等同仓组件一致）。
 */
export interface LhImagePreviewProps {
  /** 图片地址列表（空值自动过滤） */
  images?: string[]
  /** 当前下标（受控；-1 或不传 = 关闭） */
  modelValue?: number
  /** 循环翻页（默认 true） */
  loop?: boolean
  /** 展示下标指示（默认 true；薄壳端由原生预览承载，登记不生效） */
  showIndex?: boolean
  /** 滑动动画时长 ms（默认 300；登记不生效） */
  swipeDuration?: number
  /** 点击遮罩关闭（默认 true；登记不生效） */
  closeOnPressOverlay?: boolean
  /** 桌面端展示关闭按钮（默认 true；登记不生效） */
  showClose?: boolean
  /** 双指缩放下限（默认 1；原生预览消费，登记不生效） */
  minZoom?: number
  /** 双指缩放上限（默认 3；原生预览消费，登记不生效） */
  maxZoom?: number
  /** 无障碍可达名称（默认「图片预览 第 i / N 张」） */
  label?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhImagePreviewResolvedProps = LhImagePreviewProps & {
  loop: boolean
  showIndex: boolean
  swipeDuration: number
  closeOnPressOverlay: boolean
  showClose: boolean
  minZoom: number
  maxZoom: number
}

/** 事件定义（与 plus 同构；uni-app emits 驼峰命名） */
export interface LhImagePreviewEmits {
  /** 下标回写（v-model） */
  'update:modelValue': (value: number) => void
  /** 下标变化（open / 受控切换时触发） */
  change: (index: number) => void
  /** 关闭（close() 或外部置 -1 时触发） */
  close: () => void
}
