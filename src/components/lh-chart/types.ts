import type { LhChartData, LhChartType } from '@lh-ui/share/core/chart'
import type { LhSxProps } from '@lh-ui/share/core/shared'

export type { LhChartData, LhChartType, LhChartSeries } from '@lh-ui/share/core/chart'

/** 图表组件 Props（与 plus / wxapp 同构） */
export interface LhChartProps {
  /** 图表类型（bar 柱状 / line 折线 / area 面积 / pie 饼图 / donut 环形） */
  type?: LhChartType
  /** 数据（labels 类目标签 + series 数据序列） */
  data?: LhChartData
  /** 画布高度（px，宽度跟随容器 100%） */
  height?: number
  /** 入场动画（requestAnimationFrame 驱动） */
  animated?: boolean
  /** 显示图例（可点击切换系列 / 扇区显隐） */
  showLegend?: boolean
  /** 触摸 tooltip */
  showTooltip?: boolean
  /** line / area：折线平滑（单调三次贝塞尔） */
  smooth?: boolean
  /** bar / area：堆叠形态（负值按 0 计入堆叠，需正负对比请用分组形态） */
  stack?: boolean
  /** pie：内半径比例（0 实心；donut 类型缺省 0.6，与本属性就低） */
  innerRadius?: number
  /** 空数据态文案（空走端内默认文案） */
  emptyText?: string
  /** 自定义类名（透传到根节点） */
  customClass?: string
  /** sx 快速布局属性 */
  sx?: LhSxProps
}

/** withDefaults 之后的 props 类型（这些字段在 SFC 里有默认值，运行时保证非空） */
export type LhChartResolvedProps = LhChartProps & {
  type: LhChartType
  data: LhChartData
  height: number
  animated: boolean
  showLegend: boolean
  showTooltip: boolean
  smooth: boolean
  stack: boolean
  innerRadius: number
  emptyText: string
}

/** select 事件 detail（命中数据点时触发） */
export type { LhChartSelectDetail } from './logic'
