<template>
  <view
    :class="[refreshClass, props.customClass]"
    :style="sxStyle"
    :aria-label="refreshAria['aria-label']"
    :aria-busy="state === 'loading'"
  >
    <scroll-view
      :scroll-y="true"
      class="lh-pull-refresh__scroll"
      :refresher-enabled="!props.disabled"
      :refresher-triggered="props.modelValue ?? false"
      refresher-default-style="none"
      :refresher-threshold="props.headHeight"
      @refresherrefresh="onRefresherRefresh"
      @refresherpulling="onRefresherPulling"
      @refresherabort="onRefresherReset"
      @refresherrestore="onRefresherReset"
    >
      <view
        class="lh-pull-refresh__head"
        :style="{ height: Math.max(0, Math.min(distance, headHeightDouble)) + 'px' }"
      >
        <slot name="head" :state="state">
          <text class="lh-pull-refresh__text">{{ headText }}</text>
        </slot>
      </view>
      <view class="lh-pull-refresh__content">
        <slot></slot>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts" setup>
import { useLhPullRefresh } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhPullRefreshProps } from './types'

defineOptions({
  name: 'LhPullRefresh',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhPullRefreshProps>(), {
  modelValue: false,
  headHeight: 50,
  pullingText: undefined,
  loosingText: undefined,
  loadingText: undefined,
  successText: undefined,
  disabled: false,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  refresh: []
}>()

const {
  state,
  distance,
  refreshClass,
  sxStyle,
  refreshAria,
  headText,
  onRefresherRefresh,
  onRefresherPulling,
  onRefresherReset,
} = useLhPullRefresh(props, emit as LhEmitFn<'update:modelValue' | 'refresh'>)

// head 可见高度上限：阈值的两倍（阻尼收敛，与 web 端 dampenPull 的视觉量级对齐）
const headHeightDouble = props.headHeight * 2
</script>

<style src="./style.css"></style>
