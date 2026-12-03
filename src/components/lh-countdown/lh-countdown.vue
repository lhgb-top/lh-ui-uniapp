<template>
  <view
    :class="[countdownClass, props.customClass]"
    :style="sxStyle"
    role="timer"
    :aria-label="ariaLabelText"
  >
    <template v-for="(seg, index) in segments">
      <text
        v-if="isToken(seg)"
        :key="`v-${index}`"
        class="lh-countdown__value"
      >{{ values[seg] }}</text>
      <text
        v-else
        :key="`s-${index}`"
        class="lh-countdown__sep"
      >{{ seg }}</text>
    </template>
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
import { useLhCountdown } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhCountdownProps } from './types'

defineOptions({
  name: 'LhCountdown',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhCountdownProps>(), {
  modelValue: undefined,
  time: undefined,
  format: 'HH:mm:ss',
  autoStart: true,
  millisecond: false,
  disabled: false,
  ariaLabel: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number]
  finish: []
}>()

const {
  segments,
  isToken,
  values,
  sxStyle,
  countdownClass,
  ariaLabelText,
  start,
  pause,
  reset,
} = useLhCountdown(
  props,
  emit as LhEmitFn<'update:modelValue' | 'change' | 'finish'>,
)

defineExpose({ start, pause, reset })
</script>

<style src="./style.css"></style>
