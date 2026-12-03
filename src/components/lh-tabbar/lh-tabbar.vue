<template>
  <view
    :class="outerClasses"
    :style="sxStyle"
  >
    <view
      :class="[...tabbarClasses, props.customClass]"
      role="tablist"
    >
      <view
        v-for="(item, index) in items"
        :key="index"
        :class="itemClasses(index)"
        role="tab"
        :aria-selected="itemActive(index)"
        :aria-label="itemAria(index)"
        :aria-disabled="item.disabled === true"
        @click="handleItemClick(index)"
      >
        <view
          v-if="hasIcon(index) || badgeText(index)"
          class="lh-tabbar__icon"
        >
          <lh-icon
            v-if="iconName(index)"
            :name="iconName(index)!"
            aria-hidden="true"
          />
          <!-- 角标：badge===true 或 dot=true 画圆点；数字（>99 显示 99+）画角标 -->
          <view
            v-if="badgeText(index) === 'dot'"
            class="lh-tabbar__dot"
            aria-hidden="true"
          />
          <text
            v-else-if="badgeText(index)"
            class="lh-tabbar__badge"
          >
            {{ badgeText(index) }}
          </text>
        </view>
        <text class="lh-tabbar__text">{{ item.text }}</text>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhTabbar } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhTabbarItem, LhTabbarProps } from './types'

defineOptions({
  name: 'LhTabbar',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhTabbarProps>(), {
  modelValue: 0,
  items: () => [],
  fixed: true,
  placeholder: true,
  safeAreaInsetBottom: true,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  select: [index: number, item: LhTabbarItem]
}>()

const {
  items,
  outerClasses,
  tabbarClasses,
  sxStyle,
  itemClasses,
  itemAria,
  itemActive,
  badgeText,
  iconName,
  hasIcon,
  handleItemClick,
} = useLhTabbar(props, emit as LhEmitFn<'update:modelValue' | 'select'>)
</script>

<style src="./style.css"></style>
