<template>
  <view
    :class="[rootClasses, props.customClass]"
    :style="sxStyle"
    :aria-label="ariaLabel"
  >
    <text
      v-for="(seg, i) in segments"
      :key="i"
      :class="seg.hit ? ['lh-highlight__mark', props.highlightClass] : undefined"
      :style="seg.hit ? props.highlightStyle : undefined"
    >{{ seg.text }}</text>
  </view>
</template>

<script lang="ts" setup>
import { useLhHighlight } from './logic'
import { LH_HIGHLIGHT_DEFAULTS } from '@lh-ui/share/core/highlight'
import type { LhHighlightProps } from './types'

defineOptions({
  name: 'LhHighlight',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhHighlightProps>(), {
  keywords: undefined,
  caseSensitive: LH_HIGHLIGHT_DEFAULTS.caseSensitive,
  maxLength: undefined,
  highlightClass: undefined,
  highlightStyle: undefined,
  highlightLabel: undefined,
  customClass: undefined,
  sx: undefined,
})

const { segments, rootClasses, sxStyle, ariaLabel } = useLhHighlight(props)
</script>

<style src="./style.css"></style>
