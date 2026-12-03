<template>
  <view
    :class="[rootClasses, props.customClass]"
    :style="sxStyle"
    :aria-label="ariaLabel"
  >
    <text class="lh-ellipsis__text" :style="clampStyle">{{ displayText }}</text>
    <text
      v-if="props.expandable"
      class="lh-ellipsis__action"
      role="button"
      :aria-expanded="isExpanded ? 'true' : 'false'"
      @click="onActionClick"
    >{{ actionLabel }}</text>
  </view>
</template>

<script lang="ts" setup>
import { useLhEllipsis } from './logic'
import type { LhEmitFn } from '@/types/emit'
import { LH_ELLIPSIS_DEFAULTS } from '@lh-ui/share/core/ellipsis'
import type { LhEllipsisProps } from './types'

defineOptions({
  name: 'LhEllipsis',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhEllipsisProps>(), {
  content: undefined,
  rows: LH_ELLIPSIS_DEFAULTS.rows,
  expandable: LH_ELLIPSIS_DEFAULTS.expandable,
  expanded: undefined,
  actionText: undefined,
  position: LH_ELLIPSIS_DEFAULTS.position,
  ellipsisLabel: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:expanded': [value: boolean]
  change: [value: boolean]
  clickAction: []
}>()

const {
  isExpanded,
  rootClasses,
  clampStyle,
  sxStyle,
  displayText,
  actionLabel,
  ariaLabel,
  onActionClick,
} = useLhEllipsis(props, emit as LhEmitFn<'update:expanded' | 'change' | 'clickAction'>)
</script>

<style src="./style.css"></style>
