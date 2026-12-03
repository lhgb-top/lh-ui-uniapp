<template>
  <view
    :class="[...rootClasses, props.customClass]"
    :style="sxStyle"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="ariaValueNow"
    :aria-label="ariaLabel"
  >
    <canvas
      :id="canvasId"
      type="2d"
      class="lh-circle-progress__canvas"
      :style="canvasStyle"
    />
    <view
      v-if="props.showText"
      class="lh-circle-progress__text"
    >
      <slot>{{ text }}</slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhCircleProgress } from './logic'
import { LH_CIRCLE_PROGRESS_DEFAULTS } from '@lh-ui/share/core/circle-progress'
import type { LhCircleProgressProps } from './types'

defineOptions({
  name: 'LhCircleProgress',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhCircleProgressProps>(), {
  modelValue: 0,
  size: LH_CIRCLE_PROGRESS_DEFAULTS.size,
  strokeWidth: LH_CIRCLE_PROGRESS_DEFAULTS.strokeWidth,
  color: undefined,
  trackColor: undefined,
  clockwise: LH_CIRCLE_PROGRESS_DEFAULTS.clockwise,
  startAngle: LH_CIRCLE_PROGRESS_DEFAULTS.startAngle,
  showText: LH_CIRCLE_PROGRESS_DEFAULTS.showText,
  format: undefined,
  linecap: LH_CIRCLE_PROGRESS_DEFAULTS.linecap,
  label: undefined,
  customClass: undefined,
  sx: undefined,
})

const { canvasId, rootClasses, sxStyle, text, ariaValueNow, ariaLabel, canvasStyle } =
  useLhCircleProgress(props)
</script>

<style src="./style.css"></style>
