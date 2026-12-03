import type { LhSxProps } from '@lh-ui/share/core/shared'
import type { LhSearchShape } from '@lh-ui/share/core/search'

/**
 * Search 组件 Props（与 plus 同构）
 *
 * 平台差异（登记）：输入为原生 input（confirm-type="search"，@confirm 映射
 * 到 search 事件）；@input 经防抖合并回写 update:modelValue；清除按钮由
 * 纯函数派生（clearable + 有值 + 可交互）。
 */
export interface LhSearchProps {
  /** 搜索词（受控，v-model） */
  modelValue?: string
  /** 占位文案 */
  placeholder?: string
  /** 形状：round 圆角胶囊（默认）/ square 方角 */
  shape?: LhSearchShape
  /** 有值时显示清除按钮（默认 true） */
  clearable?: boolean
  /** 禁用 */
  disabled?: boolean
  /** 只读（可聚焦不可输入） */
  readonly?: boolean
  /** 最大输入长度 */
  maxLength?: number
  /** 取消按钮文案（不传 / 空串 = 不渲染取消按钮） */
  cancelText?: string
  /** 无障碍名称（未传取 placeholder / 值兜底） */
  ariaLabel?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhSearchResolvedProps = LhSearchProps & {
  placeholder: string
  shape: LhSearchShape
  clearable: boolean
  disabled: boolean
  readonly: boolean
}
