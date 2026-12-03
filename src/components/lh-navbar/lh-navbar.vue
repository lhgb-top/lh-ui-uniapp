<template>
  <view
    :class="outerClasses"
    :style="sxStyle"
  >
    <view
      :class="[...navbarClasses, props.customClass]"
      role="navigation"
      :aria-label="ariaLabel"
    >
      <!-- 左区：具名插槽 > props 文案/图标按钮；任一存在才渲染 -->
      <view
        v-if="hasLeft"
        class="lh-navbar__left"
      >
        <slot name="left">
          <view
            class="lh-navbar__btn"
            role="button"
            :aria-label="leftAriaLabel"
            @click="handleLeftClick"
          >
            <lh-icon
              v-if="props.leftIcon"
              :name="props.leftIcon"
              class="lh-navbar__icon"
              aria-hidden="true"
            />
            <text v-if="props.leftText">{{ props.leftText }}</text>
          </view>
        </slot>
      </view>

      <!-- 标题：具名插槽 > props.title；flex:1 撑满中段（样式在 share styles） -->
      <view class="lh-navbar__title">
        <slot name="title">{{ props.title }}</slot>
      </view>

      <!-- 右区：同左区 -->
      <view
        v-if="hasRight"
        class="lh-navbar__right"
      >
        <slot name="right">
          <view
            class="lh-navbar__btn"
            role="button"
            :aria-label="rightAriaLabel"
            @click="handleRightClick"
          >
            <lh-icon
              v-if="props.rightIcon"
              :name="props.rightIcon"
              class="lh-navbar__icon"
              aria-hidden="true"
            />
            <text v-if="props.rightText">{{ props.rightText }}</text>
          </view>
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhNavbar } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhNavbarProps } from './types'

defineOptions({
  name: 'LhNavbar',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhNavbarProps>(), {
  title: undefined,
  leftText: undefined,
  leftIcon: undefined,
  rightText: undefined,
  rightIcon: undefined,
  bordered: true,
  fixed: false,
  placeholder: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'left-click': []
  'right-click': []
}>()

const {
  outerClasses,
  navbarClasses,
  sxStyle,
  ariaLabel,
  hasLeft,
  hasRight,
  leftAriaLabel,
  rightAriaLabel,
  handleLeftClick,
  handleRightClick,
} = useLhNavbar(props, emit as LhEmitFn<'left-click' | 'right-click'>)
</script>

<style src="./style.css"></style>
