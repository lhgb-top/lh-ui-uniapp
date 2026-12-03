<template>
  <view :class="['lh-index-bar__group', props.customClass]" :style="groupStyle">
    <view
      :id="anchorIdValue"
      :class="anchorClasses"
      :data-lh-index-anchor="props.index"
      :style="anchorStyle"
    >
      <text>{{ props.index }}</text>
    </view>
    <view class="lh-index-bar__group-body">
      <slot></slot>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, inject, type Ref } from 'vue'
import { getIndexBarAnchorClassNames, isActiveIndex } from '@lh-ui/share/core/index-bar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { LH_INDEX_BAR_KEY, type LhIndexBarContext } from '../lh-index-bar/types'
import type { LhIndexBarGroupProps } from './types'

defineOptions({
  name: 'LhIndexBarGroup',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhIndexBarGroupProps>(), {
  customClass: undefined,
  sx: undefined,
})

/** 父级 LhIndexBar 注入的上下文（无父级时降级为不亮、id 自生） */
const context = inject<Ref<LhIndexBarContext> | null>(LH_INDEX_BAR_KEY, null)

const anchorIdValue = computed(() => context?.value.anchorId(props.index) ?? `anchor-${props.index}`)
const anchorClasses = computed(() =>
  getIndexBarAnchorClassNames(isActiveIndex(context?.value.active ?? '', props.index)),
)
const anchorStyle = computed<Record<string, string>>(() => {
  const out: Record<string, string> = {}
  const color = context?.value.highlightColor
  if (color && isActiveIndex(context?.value.active ?? '', props.index)) out.color = color
  return out
})
const groupStyle = computed(() => sxToStyle(props.sx ?? {}))
</script>
