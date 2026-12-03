<template>
  <view
    :class="[carouselClass, props.customClass]"
    :style="rootStyle"
    role="region"
    :aria-roledescription="ariaAttrs['aria-roledescription']"
    :aria-label="ariaAttrs['aria-label']"
  >
    <swiper
      class="lh-carousel__swiper"
      :current="current"
      :autoplay="autoplayEnabled"
      :interval="autoplayInterval"
      :circular="circularEnabled"
      @change="onSwiperChange"
    >
      <swiper-item
        v-for="(item, index) in items"
        :key="index"
        :aria-hidden="index !== current"
      >
        <slot
          name="item"
          :index="index"
          :item="item"
        ></slot>
      </swiper-item>
    </swiper>

    <view
      v-if="showDots"
      class="lh-carousel__indicator"
      role="tablist"
    >
      <view
        v-for="dot in dots"
        :key="dot.index"
        :class="dot.classes"
        :aria-label="`${dot.index + 1} / ${count}`"
        @click="goTo(dot.index)"
      ></view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhCarousel } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhCarouselProps } from './types'

defineOptions({
  name: 'LhCarousel',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhCarouselProps>(), {
  modelValue: undefined,
  items: undefined,
  autoplay: 0,
  loop: true,
  indicator: 'dots',
  indicatorPosition: 'bottom',
  height: 200,
  showArrow: false,
  disabled: false,
  ariaLabel: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number]
}>()

const {
  count,
  current,
  carouselClass,
  rootStyle,
  ariaAttrs,
  autoplayEnabled,
  autoplayInterval,
  circularEnabled,
  showDots,
  dots,
  onSwiperChange,
  goTo,
  go,
} = useLhCarousel(
  props,
  emit as LhEmitFn<'update:modelValue' | 'change'>,
)

defineExpose({ prev: () => go(-1), next: () => go(1), goTo })
</script>

<style src="./style.css"></style>
