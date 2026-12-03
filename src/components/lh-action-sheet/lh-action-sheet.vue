<template>
  <lh-root-portal v-if="visible">
    <!-- 暗色遮罩（层级比面板低一档；样式内联：share 的 action-sheet 样式不承担遮罩，
         按其注释「遮罩与 z-index 由各端 overlay 栈承载」由本端落地） -->
    <view
      class="lh-action-sheet__overlay"
      :style="overlayStyle"
      @click="handleMaskClick"
    />
    <!-- 面板本体：share 的 .lh-action-sheet 提供 fixed 底部圆角卡片 + 进出位移过渡 -->
    <view
      :class="[...actionSheetClasses, props.customClass]"
      :style="panelStyle"
      role="dialog"
      :aria-label="ariaLabel"
      @click.stop
    >
      <view
        v-if="props.title"
        class="lh-action-sheet__header"
      >
        <text class="lh-action-sheet__title">{{ props.title }}</text>
      </view>

      <!-- 分组列表：同 group 相邻划分为一组，组间分隔线由 share 样式绘制 -->
      <view
        v-for="(group, groupIndex) in groups"
        :key="groupIndex"
        class="lh-action-sheet__group"
      >
        <view
          v-for="entry in group"
          :key="entry.index"
          :class="itemClasses(entry)"
          role="button"
          :aria-disabled="entry.item.disabled === true"
          @click="handleItemClick(entry)"
        >
          <text
            class="lh-action-sheet__name"
            :style="itemNameStyle(entry)"
          >
            {{ entry.item.name }}
          </text>
          <text
            v-if="entry.item.subname"
            class="lh-action-sheet__subname"
          >
            {{ entry.item.subname }}
          </text>
        </view>
      </view>

      <view
        v-if="showCancel"
        class="lh-action-sheet__cancel"
        role="button"
        :aria-label="cancelTextLabel"
        @click="handleCancel"
      >
        <text>{{ cancelTextLabel }}</text>
      </view>
    </view>
  </lh-root-portal>
</template>

<script lang="ts" setup>
import { useLhActionSheet } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhActionSheetItem, LhActionSheetProps } from './types'

defineOptions({
  name: 'LhActionSheet',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhActionSheetProps>(), {
  modelValue: false,
  items: () => [],
  title: undefined,
  cancelText: undefined,
  closeOnClickMask: true,
  safeAreaInsetBottom: true,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  select: [item: LhActionSheetItem, index: number]
  cancel: []
}>()

const {
  visible,
  groups,
  actionSheetClasses,
  overlayStyle,
  panelStyle,
  ariaLabel,
  cancelTextLabel,
  showCancel,
  itemClasses,
  itemNameStyle,
  handleMaskClick,
  handleItemClick,
  handleCancel,
} = useLhActionSheet(props, emit as LhEmitFn<'update:modelValue' | 'select' | 'cancel'>)
</script>

<style src="./style.css"></style>
