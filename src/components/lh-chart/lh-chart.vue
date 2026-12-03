<template>
  <view
    :class="[...rootClass, props.customClass]"
    :style="rootStyle"
    aria-role="img"
    :aria-label="ariaLabel"
  >
    <!-- 图例（可点击切换系列 / 扇区显隐） -->
    <view
      v-if="legendVisible"
      class="lh-chart__legend"
    >
      <view
        v-for="item in legendItems"
        :key="item.index"
        class="lh-chart__legend-item"
        :class="{ 'lh-chart__legend-item--hidden': item.hidden }"
        @click="onLegendTap(item.index)"
      >
        <view
          class="lh-chart__legend-dot"
          :style="{ backgroundColor: item.color }"
        />
        <text>{{ item.name }}</text>
      </view>
    </view>

    <!-- 画布 + 触摸 tooltip 浮层 + 主题探针（empty 时整块不渲染，canvas 节点按需重建） -->
    <view
      v-if="!empty"
      class="lh-chart__canvas"
      :style="{ height: `${canvasHeight}px` }"
    >
      <canvas
        :id="canvasId"
        type="2d"
        class="lh-chart__canvas-element"
        style="width: 100%; height: 100%;"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
      />

      <!-- 触摸提示层：view 浮层（canvas 只做 hit-test，文字天然清晰） -->
      <view
        v-if="tooltip.visible"
        class="lh-chart__tooltip"
        :class="{ 'lh-chart__tooltip--below': tooltip.below }"
        :style="{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }"
      >
        <view class="lh-chart__tooltip-title">{{ tooltip.title }}</view>
        <view
          v-for="row in tooltip.rows"
          :key="row.name"
          class="lh-chart__tooltip-row"
        >
          <view
            class="lh-chart__tooltip-dot"
            :style="{ backgroundColor: row.color }"
          />
          <view class="lh-chart__tooltip-name">{{ row.name }}</view>
          <view class="lh-chart__tooltip-value">{{ row.value }}</view>
        </view>
      </view>

      <!-- 主题探针（隐藏 1px，颜色令牌经计算样式解析供 canvas 绘制；与
           LH_CHART_PROBE_TOKENS 顺序一一对应，令牌内置字面量回退） -->
      <view class="lh-chart__probe" style="color: var(--lh-chart-series-1, #2B4C7C);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-series-2, #5B8C5A);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-series-3, #C4A35A);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-series-4, #B23A3A);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-series-5, #7A6AA8);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-series-6, #6E96A8);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-axis-color, #8A8A8A);" />
      <view class="lh-chart__probe" style="color: var(--lh-chart-grid-color, #EEE9E2);" />
      <view class="lh-chart__probe" style="color: var(--lh-bg-color, #FAF6F0);" />
    </view>

    <!-- 空数据态 -->
    <view
      v-if="empty"
      class="lh-chart__empty"
    >
      {{ emptyText }}
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhChart } from './logic'
import type { LhChartProps } from './types'

defineOptions({
  name: 'LhChart',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhChartProps>(), {
  type: 'line',
  data: () => ({ series: [] }),
  height: 320,
  animated: true,
  showLegend: true,
  showTooltip: true,
  smooth: false,
  stack: false,
  innerRadius: 0,
  emptyText: '',
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  /** 命中数据点（抬手提交，detail 见 LhChartSelectDetail） */
  select: [detail: {
    label: string
    seriesName: string
    value: number
    x: number
    y: number
  }]
}>()

const {
  canvasId,
  rootClass,
  legendItems,
  legendVisible,
  empty,
  emptyText,
  ariaLabel,
  canvasHeight,
  tooltip,
  rootStyle,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onLegendTap,
} = useLhChart(props, emit)
</script>

<!-- 端内补样式：主题探针视图（隐藏 1px view，canvas 绘制前经计算样式解析令牌颜色；
     与 wxapp 仓 build-styles 的 chart 补丁同源，本仓按惯例写 SFC 内联 style） -->
<style>
.lh-chart__probe {
  position: absolute;
  top: 0;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
}
</style>

<style src="./style.css"></style>
