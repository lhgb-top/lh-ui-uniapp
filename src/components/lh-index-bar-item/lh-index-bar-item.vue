<template>
  <view :class="itemClasses" :style="itemStyle">
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhIndexBarItemProps } from './types'

defineOptions({
  name: 'LhIndexBarItem',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhIndexBarItemProps>(), {
  disabled: false,
  customClass: undefined,
  sx: undefined,
})

const itemClasses = computed(() => [
  'lh-index-bar__item',
  ...(props.disabled ? ['lh-index-bar__item--disabled'] : []),
  ...(props.customClass ? [props.customClass] : []),
])
const itemStyle = computed(() => sxToStyle(props.sx ?? {}))
</script>
