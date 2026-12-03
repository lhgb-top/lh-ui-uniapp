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
      class="lh-barcode__canvas"
      :style="canvasStyle"
    />
    <text
      v-if="props.showText && barcodeText"
      class="lh-barcode__text"
    >
      {{ barcodeText }}
    </text>
  </view>
</template>

<script lang="ts" setup>
import { useLhBarcode } from './logic'
import { LH_BARCODE_DEFAULTS } from '@lh-ui/share/core/barcode'
import type { LhBarcodeProps } from './types'

defineOptions({
  name: 'LhBarcode',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhBarcodeProps>(), {
  value: '',
  type: LH_BARCODE_DEFAULTS.type,
  height: LH_BARCODE_DEFAULTS.height,
  margin: LH_BARCODE_DEFAULTS.margin,
  color: undefined,
  bgColor: undefined,
  showText: LH_BARCODE_DEFAULTS.showText,
  customClass: undefined,
  sx: undefined,
})

const { canvasId, rootClasses, sxStyle, canvasStyle, barcodeText, ariaLabel } = useLhBarcode(props)
</script>

<style src="./style.css"></style>
