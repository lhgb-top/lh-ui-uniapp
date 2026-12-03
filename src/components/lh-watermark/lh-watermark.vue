<template>
  <view
    :class="[rootClasses, props.customClass]"
    :style="sxStyle"
    :aria-label="ariaLabel"
  >
    <slot></slot>
    <view
      v-if="renderLayer"
      class="lh-watermark__cells"
      :style="layerStyle"
      aria-hidden="true"
    >
      <view
        v-for="cell in cells"
        :key="cell.key"
        class="lh-watermark__cell"
        :style="cell.cellStyle"
      >
        <image
          v-if="props.image"
          class="lh-watermark__cell-img"
          :src="props.image"
          mode="aspectFit"
        />
        <text v-else class="lh-watermark__cell-text">{{ text }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useLhWatermark } from './logic'
import type { LhWatermarkProps } from './types'

defineOptions({
  name: 'LhWatermark',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhWatermarkProps>(), {
  content: undefined,
  image: undefined,
  opacity: 0.15,
  rotate: -22,
  gapX: 100,
  gapY: undefined,
  fontSize: undefined,
  fontColor: undefined,
  zIndex: undefined,
  fullscreen: false,
  disabled: false,
  customClass: undefined,
  sx: undefined,
})

const {
  cells,
  renderLayer,
  rootClasses,
  sxStyle,
  ariaLabel,
  layerStyle,
  lines,
} = useLhWatermark(props)

const text = computed(() => lines.value.join('\n'))
</script>
