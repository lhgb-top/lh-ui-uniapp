<template>
  <view
    :class="[...rootClasses, props.customClass]"
    :style="sxStyle"
    role="dialog"
    aria-modal="true"
    :aria-label="ariaLabel"
  >
    <slot
      :index="current"
      :total="images.length"
      :index-text="indexText"
      :open="open"
      :close="close"
    />
  </view>
</template>

<script lang="ts" setup>
import { useLhImagePreview } from './logic'
import { LH_IMAGE_PREVIEW_DEFAULTS } from '@lh-ui/share/core/image-preview'
import type { LhEmitFn } from '@/types/emit'
import type { LhImagePreviewProps } from './types'

defineOptions({
  name: 'LhImagePreview',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhImagePreviewProps>(), {
  images: undefined,
  modelValue: undefined,
  loop: LH_IMAGE_PREVIEW_DEFAULTS.loop,
  showIndex: LH_IMAGE_PREVIEW_DEFAULTS.showIndex,
  swipeDuration: LH_IMAGE_PREVIEW_DEFAULTS.swipeDuration,
  closeOnPressOverlay: LH_IMAGE_PREVIEW_DEFAULTS.closeOnPressOverlay,
  showClose: LH_IMAGE_PREVIEW_DEFAULTS.showClose,
  minZoom: LH_IMAGE_PREVIEW_DEFAULTS.minZoom,
  maxZoom: LH_IMAGE_PREVIEW_DEFAULTS.maxZoom,
  label: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [index: number]
  close: []
}>()

const { current, images, rootClasses, sxStyle, indexText, ariaLabel, open, close } =
  useLhImagePreview(props, emit as LhEmitFn<'update:modelValue' | 'change' | 'close'>)

defineExpose({ open, close, current })
</script>
