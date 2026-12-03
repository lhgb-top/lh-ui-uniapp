<template>
  <view
    :class="[...rootClasses, props.customClass]"
    :style="sxStyle"
    role="img"
    :aria-label="ariaLabel"
  >
    <canvas
      :id="canvasId"
      type="2d"
      class="lh-qrcode__canvas"
      :style="canvasStyle"
    />
  </view>
</template>

<script lang="ts" setup>
import { useLhQrcode } from './logic'
import { LH_QRCODE_DEFAULTS, LH_QRCODE_DEFAULT_SIZE } from './logic'
import type { LhQrcodeProps } from './types'

defineOptions({
  name: 'LhQrcode',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhQrcodeProps>(), {
  value: '',
  level: LH_QRCODE_DEFAULTS.level,
  version: LH_QRCODE_DEFAULTS.version,
  margin: LH_QRCODE_DEFAULTS.margin,
  color: undefined,
  bgColor: undefined,
  size: LH_QRCODE_DEFAULT_SIZE,
  customClass: undefined,
  sx: undefined,
})

const { canvasId, rootClasses, sxStyle, ariaLabel, canvasStyle } = useLhQrcode(props)
</script>

<style src="./style.css"></style>
