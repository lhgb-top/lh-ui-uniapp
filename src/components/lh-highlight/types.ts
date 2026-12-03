import type { LhSxProps } from '@lh-ui/share/core/shared'

/**
 * Highlight 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：本端无平台特化——切分与命中换算全部复用 share core
 * 纯函数，视图侧把 Segment[] 渲染为 `text` 段循环（uni-app 的 inline
 * 文本节点），命中段追加 `lh-highlight__mark` 类名。mark 的视觉（颜色 /
 * 加粗）由 share 样式源统一承担。
 *
 * 注：不直接 extends share core 的 LhHighlightProps——SFC 编译期
 * defineProps 的类型解析不跨包，契约字段在本地同构重声明（与
 * LhEllipsisProps 等同仓组件一致）。
 */
export interface LhHighlightProps {
  /** 文本内容（必填） */
  content: string
  /** 关键词（字符串或数组；空字符串自动忽略） */
  keywords?: string | string[]
  /** 大小写敏感（默认 false：大小写归一匹配，命中段原样输出） */
  caseSensitive?: boolean
  /** 内容最大长度（>0 时截断至该长度并追加省略号，再切分） */
  maxLength?: number
  /** 追加到命中段 mark 的类名 */
  highlightClass?: string
  /** 命中段 mark 的内联样式字符串 */
  highlightStyle?: string
  /** 无障碍标签（未传取内容前 40 字摘要） */
  highlightLabel?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhHighlightResolvedProps = LhHighlightProps & {
  content: string
  caseSensitive: boolean
}
