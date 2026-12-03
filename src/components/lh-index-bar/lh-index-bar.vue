<template>
  <view
    :class="[barClasses, props.customClass]"
    :style="sxStyle"
    role="navigation"
    :aria-label="barAria"
  >
    <scroll-view
      :scroll-y="true"
      class="lh-index-bar__content"
      :scroll-into-view="scrollIntoView"
      @scroll="onScroll"
    >
      <slot></slot>
    </scroll-view>

    <view
      v-if="list.length"
      class="lh-index-bar__sidebar"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend.passive="onTouchEnd"
      @touchcancel.passive="onTouchEnd"
    >
      <view
        v-for="key in list"
        :key="key"
        :class="getItemClasses(key)"
        :style="getItemStyle(key)"
        @click="onSelectIndex(key)"
      >
        <slot name="item" :index="key">
          <text>{{ key }}</text>
        </slot>
      </view>
    </view>

    <view v-if="toastVisible" class="lh-index-bar__toast">
      <text>{{ toastIndex }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, provide } from 'vue'
import { useLhIndexBar } from './logic'
import { LH_INDEX_BAR_KEY, type LhIndexBarContext } from './types'
import type { LhEmitFn } from '@/types/emit'
import type { LhIndexBarProps } from './types'

defineOptions({
  name: 'LhIndexBar',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhIndexBarProps>(), {
  indexList: undefined,
  sticky: true,
  stickyOffsetTop: 0,
  highlightColor: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{ (e: 'select', index: string): void }>() as LhEmitFn<'select'>

const {
  active,
  list,
  barClasses,
  sxStyle,
  barAria,
  toastVisible,
  toastIndex,
  scrollIntoView,
  anchorId,
  onScroll,
  onSelectIndex,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  getItemClasses,
  getItemStyle,
} = useLhIndexBar(props, emit)

provide(
  LH_INDEX_BAR_KEY,
  computed<LhIndexBarContext>(() => ({
    active: active.value,
    highlightColor: props.highlightColor ?? '',
    anchorId,
  })),
)
</script>
