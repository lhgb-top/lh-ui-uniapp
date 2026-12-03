<template>
  <view
    v-if="!closed"
    :class="[...rootClasses, props.customClass]"
    :style="sxStyle"
    role="marquee"
    :aria-label="ariaLabel"
  >
    <!-- 左侧通告图标（默认 bell；空串可隐藏） -->
    <view
      v-if="props.leftIcon"
      class="lh-notice-bar__icon"
      :aria-label="iconAriaLabel"
    >
      <lh-icon
        :name="props.leftIcon"
        aria-hidden="true"
      />
    </view>

    <!-- 滚动视口（溢出隐藏）+ 内容节点（位移由数据驱动：H5 rAF 帧步进 / MP setData 口径） -->
    <view
      :id="viewportId"
      class="lh-notice-bar__viewport"
      @click="handleReplay"
    >
      <text
        :id="contentId"
        class="lh-notice-bar__content"
        :style="contentStyle"
      >
        {{ currentLine }}
      </text>
    </view>

    <!-- 右侧关闭按钮 -->
    <view
      v-if="props.closeable"
      class="lh-notice-bar__close"
      role="button"
      :aria-label="closeAriaLabel"
      @click="handleClose"
    >
      <lh-icon
        name="close"
        aria-hidden="true"
      />
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhNoticeBar } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhNoticeBarProps } from './types'

defineOptions({
  name: 'LhNoticeBar',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhNoticeBarProps>(), {
  text: undefined,
  mode: 'roll',
  speed: 60,
  delay: 1000,
  closeable: false,
  leftIcon: 'bell',
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  close: []
  replay: []
}>()

const {
  viewportId,
  contentId,
  closed,
  currentLine,
  rootClasses,
  sxStyle,
  contentStyle,
  ariaLabel,
  iconAriaLabel,
  closeAriaLabel,
  handleClose,
  handleReplay,
} = useLhNoticeBar(props, emit as LhEmitFn<'close' | 'replay'>)
</script>

<style src="./style.css"></style>
