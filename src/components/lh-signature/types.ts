import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhSignaturePoint } from '@lh-ui/share/core/signature'

/**
 * Signature 签名组件 Props（与 plus / wxapp 同构）
 *
 * canvas 2d 全端统一形态：触控事件（H5 touch / MP touch）归一为
 * LhSignaturePoint 后喂入 share core 的平滑绘制纯函数，undo 走快照 +
 * redrawSnapshot 重绘。契约字段与 share core 的 LhSignatureProps 对齐，
 * 另外追加 customClass / sx 两个本仓通用属性。
 */
export interface LhSignatureProps {
  /** 笔色（未传走令牌字面量兜底色，canvas 不能消费 var(--lh-*) 字符串） */
  penColor?: string
  /** 线宽（默认 3） */
  lineWidth?: number
  /** 画布背景色（未传为透明背景） */
  backgroundColor?: string
  /** 禁用绘制 */
  disabled?: boolean
  /** 辅助线（基准虚线，位于画布偏下 2/3 处） */
  guideline?: boolean
  /** 画布高度 px（默认 200） */
  height?: number
  /** 橡皮擦模式（擦除路径，destination-out 合成） */
  eraser?: boolean
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhSignatureResolvedProps = LhSignatureProps & {
  lineWidth: number
  disabled: boolean
  guideline: boolean
  height: number
  eraser: boolean
}

/** defineExpose 暴露的命令式方法形态（父组件 ref 调用） */
export interface LhSignatureExposed {
  /** 导出画布为 dataURL（type 默认 image/png） */
  toDataURL: (type?: string, quality?: number) => string
  /** 清空画布 */
  clear: () => void
  /** 撤销上一笔 */
  undo: () => void
  /** 画布是否为空 */
  isEmpty: () => boolean
}
