<template>
  <view
    :class="[searchClass, props.customClass]"
    :style="sxStyle"
    :aria-label="ariaLabelText"
  >
    <view class="lh-search__prefix" aria-hidden="true">
      <text class="lh-search__prefix-icon">⌕</text>
    </view>

    <!-- 原生 input：confirm-type=search 的 @confirm 映射到 search 事件 -->
    <input
      class="lh-search__input"
      type="text"
      :value="innerValue"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :maxlength="props.maxLength"
      confirm-type="search"
      :adjust-position="true"
      @input="onInput"
      @confirm="onConfirm"
      @focus="onFocus"
      @blur="onBlur"
    />

    <view
      v-if="showClear"
      class="lh-search__clear"
      aria-label="清除"
      @click="onClear"
    >
      <text class="lh-search__clear-icon">✕</text>
    </view>

    <view
      v-if="showCancel"
      class="lh-search__action"
      @click="onCancel"
    >
      <text class="lh-search__action-text">{{ props.cancelText }}</text>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { useLhSearch } from './logic'
import type { LhEmitFn } from '@/types/emit'
import type { LhSearchProps } from './types'

defineOptions({
  name: 'LhSearch',
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(defineProps<LhSearchProps>(), {
  modelValue: '',
  placeholder: '',
  shape: 'round',
  clearable: true,
  disabled: false,
  readonly: false,
  maxLength: undefined,
  cancelText: undefined,
  ariaLabel: undefined,
  customClass: undefined,
  sx: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [value: string]
  cancel: []
  clear: []
  focus: []
  blur: []
}>()

const {
  innerValue,
  searchClass,
  sxStyle,
  ariaLabelText,
  showClear,
  showCancel,
  onInput,
  onConfirm,
  onFocus,
  onBlur,
  onClear,
  onCancel,
} = useLhSearch(
  props,
  emit as LhEmitFn<'update:modelValue' | 'search' | 'cancel' | 'clear' | 'focus' | 'blur'>,
)
</script>

<style src="./style.css"></style>
