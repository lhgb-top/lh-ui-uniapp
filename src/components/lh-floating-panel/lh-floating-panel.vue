<template>
  <view
    :class="[...rootClasses, props.customClass]"
    :style="[sxStyle, panelStyle]"
    role="region"
    :aria-label="ariaLabel"
    :aria-disabled="props.disabled ? 'true' : undefined"
  >
    <view
      class="lh-floating-panel__header"
      @touchstart="onHeaderTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
    >
      <slot name="header">
        <view class="lh-floating-panel__handle" />
      </slot>
    </view>
    <view
      class="lh-floating-panel__content"
      @touchstart="onContentTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchEnd"
    >
      <slot />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhFloatingPanel } from './logic'
import { LH_FLOATING_PANEL_DEFAULTS } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhFloatingPanelProps } from './types'

defineOptions({
  name: 'LhFloatingPanel',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhFloatingPanelProps>(), {
  anchors: () => [...LH_FLOATING_PANEL_DEFAULTS.anchors],
  modelValue: undefined,
  contentDraggable: LH_FLOATING_PANEL_DEFAULTS.contentDraggable,
  safeAreaInsetBottom: LH_FLOATING_PANEL_DEFAULTS.safeAreaInsetBottom,
  disabled: LH_FLOATING_PANEL_DEFAULTS.disabled,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [index: number]
  heightChange: [height: number]
}>()

const {
  rootClasses,
  sxStyle,
  panelStyle,
  ariaLabel,
  onHeaderTouchStart,
  onContentTouchStart,
  onTouchMove,
  onTouchEnd,
} = useLhFloatingPanel(props, emit as LhEmitFn<'update:modelValue' | 'change' | 'heightChange'>)
</script>

<style src="./style.css"></style>
