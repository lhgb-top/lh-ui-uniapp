<template>
  <view
    :class="[listClass, props.customClass]"
    :style="sxStyle"
    :aria-label="ariaLabelText"
    :aria-busy="ariaBusy"
  >
    <scroll-view
      scroll-y
      class="lh-list__scroll"
      :style="scrollStyle"
      :lower-threshold="props.offset"
      @scrolltolower="onScrollToLower"
    >
      <view class="lh-list__content">
        <slot></slot>
      </view>

      <view
        v-if="state === 'loading'"
        class="lh-list__footer"
      >
        <slot name="loading">
          <lh-spinner size="small" />
        </slot>
      </view>
      <view
        v-else-if="showEmpty"
        class="lh-list__empty"
      >
        <slot name="empty">{{ props.emptyText }}</slot>
      </view>
      <view
        v-else-if="state === 'finished'"
        class="lh-list__footer"
      >
        <slot name="finished">{{ finishedText }}</slot>
      </view>
      <view
        v-else-if="state === 'error'"
        class="lh-list__footer"
      >
        <slot name="error">
          <text
            class="lh-list__error"
            @click="retry"
          >{{ errorText }}</text>
        </slot>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts" setup>
import { useLhList } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhListProps } from './types'

defineOptions({
  name: 'LhList',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhListProps>(), {
  loading: false,
  finished: false,
  error: false,
  offset: 100,
  immediateCheck: true,
  height: undefined,
  emptyText: undefined,
  ariaLabel: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  load: []
  'update:error': [value: boolean]
}>()

const {
  state,
  listClass,
  sxStyle,
  scrollStyle,
  ariaLabelText,
  ariaBusy,
  showEmpty,
  finishedText,
  errorText,
  onScrollToLower,
  retry,
} = useLhList(props, emit as LhEmitFn<'load' | 'update:error'>)
</script>

<style src="./style.css"></style>
