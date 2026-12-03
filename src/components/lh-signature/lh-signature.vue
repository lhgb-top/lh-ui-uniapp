<template>
  <view
    :class="[...rootClasses, props.customClass]"
    :style="sxStyle"
    role="region"
    :aria-label="ariaLabel"
    :aria-disabled="props.disabled ? 'true' : undefined"
  >
    <canvas
      :id="canvasId"
      type="2d"
      class="lh-signature__canvas"
      :style="canvasStyle"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
    />
    <view
      v-if="blank"
      class="lh-signature__placeholder"
    >
      <text class="lh-signature__placeholder-text">请在此签名</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhSignature } from './logic'
import { LH_SIGNATURE_DEFAULTS } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhSignaturePoint, LhSignatureProps } from './types'

defineOptions({
  name: 'LhSignature',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhSignatureProps>(), {
  penColor: undefined,
  lineWidth: LH_SIGNATURE_DEFAULTS.lineWidth,
  backgroundColor: undefined,
  disabled: LH_SIGNATURE_DEFAULTS.disabled,
  guideline: LH_SIGNATURE_DEFAULTS.guideline,
  height: LH_SIGNATURE_DEFAULTS.height,
  eraser: LH_SIGNATURE_DEFAULTS.eraser,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  start: [point: LhSignaturePoint]
  signing: [point: LhSignaturePoint]
  end: []
}>()

const {
  canvasId,
  rootClasses,
  sxStyle,
  ariaLabel,
  canvasStyle,
  blank,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  toDataURL,
  clear,
  undo,
  isEmpty,
} = useLhSignature(props, emit as LhEmitFn<'start' | 'signing' | 'end'>)

// 命令式方法（供父组件 ref 调用）
defineExpose({ toDataURL, clear, undo, isEmpty })
</script>

<style src="./style.css"></style>
