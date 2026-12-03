import type { LhNoticeBarMode } from '@lh-ui/share/core/notice-bar'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhNoticeBarMode } from '@lh-ui/share/core/notice-bar'

/**
 * NoticeBar 公告栏组件 Props（与 plus / 原生血脉同构）
 *
 * 契约由 share core 的 notice-bar 纯函数决定（splitNoticeLines /
 * shouldRollNotice / noticeRollDurationMs / noticeLoopText /
 * getNoticeBarClassNames / getNoticeBarAria），本地只同构重声明字段。
 *
 * 【uni-app 差异】滚动驱动方式与 web 端不同：
 * - H5 端用 requestAnimationFrame 帧步进更新位移；
 * - 小程序端无 CSS animation 帧步进可靠性，改由数据驱动
 *   （响应式位移 ref → 模板 transform，等价 setData 的 MP 口径），
 *   计时器步进 16ms 对齐帧率；
 * - 滚动几何（时长换算 / 是否需要滚 / 文案拆条）全部走 core 纯函数。
 */
export interface LhNoticeBarProps {
  /** 播报文案（`\n` 分隔多行时逐条滚动） */
  text?: string
  /** 播报模式（默认 roll） */
  mode?: LhNoticeBarMode
  /** 滚动速率（px/s；默认 60） */
  speed?: number
  /** 首次播放延迟（ms；默认 1000） */
  delay?: number
  /** 右侧关闭按钮 */
  closeable?: boolean
  /** 左侧通告图标名 */
  leftIcon?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhNoticeBarResolvedProps = LhNoticeBarProps & {
  mode: LhNoticeBarMode
  speed: number
  delay: number
  closeable: boolean
}
