/**
 * lh-search 组件逻辑胶水（引 share core/search 纯函数）
 *
 * 防抖触发（窗口内多次输入合并为一次 update:modelValue）、搜索键判定
 * （原生 input confirm-type=search 的 @confirm 映射到 search）、类名与
 * 清除显隐全部消费 share core/search。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  clampSearchValue,
  createSearchThrottle,
  getSearchAria,
  getSearchClassNames,
  shouldShowSearchCancel,
  shouldShowSearchClear,
} from '@lh-ui/share/core/search'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhEmitFn } from '@/types/emit'
import type { LhSearchResolvedProps } from './types'

export interface LhSearchEmits {
  /** 搜索词变化（防抖合并后回调；v-model 回写路径） */
  (e: 'update:modelValue', value: string): void
  /** 提交搜索（原生 input 的 confirm-type=search） */
  (e: 'search', value: string): void
  /** 取消按钮点击 */
  (e: 'cancel'): void
  /** 清除按钮点击（清除后回写空串） */
  (e: 'clear'): void
  /** 聚焦 */
  (e: 'focus'): void
  /** 失焦（失焦前 flush 防抖待发值） */
  (e: 'blur'): void
}

export function useLhSearch(
  props: LhSearchResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'search' | 'cancel' | 'clear' | 'focus' | 'blur'>,
) {
  /** 本地值镜像：立即响应输入；外部 modelValue 变化回写同步 */
  const innerValue = ref(props.modelValue ?? '')
  const focused = ref(false)

  watch(
    () => props.modelValue,
    (val) => {
      if ((val ?? '') !== innerValue.value) innerValue.value = val ?? ''
    },
  )

  /** 防抖触发器：窗口内多次输入合并为一次 update:modelValue */
  const throttle = createSearchThrottle((value: string) => {
    emit('update:modelValue', value)
  })

  onBeforeUnmount(() => {
    throttle.cancel()
  })

  const searchClass = computed(() =>
    getSearchClassNames({
      shape: props.shape,
      focused: focused.value,
      disabled: props.disabled,
      readonly: props.readonly,
    }).join(' '),
  )

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  const ariaLabelText = computed(() => {
    const aria = getSearchAria({
      label: props.ariaLabel,
      value: innerValue.value,
      placeholder: props.placeholder,
    })
    return aria['aria-label']
  })

  const showClear = computed(() =>
    shouldShowSearchClear({
      value: innerValue.value,
      clearable: props.clearable,
      disabled: props.disabled,
      readonly: props.readonly,
    }),
  )

  const showCancel = computed(() => shouldShowSearchCancel(props.cancelText))

  /** 原生 input @input：detail.value 经 maxLength 截断后本地暂存 + 防抖回写 */
  function onInput(event: Event): void {
    const detail = (event as unknown as { detail?: { value?: string } }).detail
    const next = clampSearchValue(detail?.value ?? '', props.maxLength)
    innerValue.value = next
    throttle.push(next)
  }

  /** 原生 input confirm-type=search 的 @confirm：立即 flush 并提交 */
  function onConfirm(): void {
    throttle.flush()
    emit('search', innerValue.value)
  }

  function onFocus(): void {
    focused.value = true
    emit('focus')
  }

  function onBlur(): void {
    focused.value = false
    throttle.flush()
    emit('blur')
  }

  function onClear(): void {
    throttle.cancel()
    innerValue.value = ''
    emit('update:modelValue', '')
    emit('clear')
  }

  function onCancel(): void {
    emit('cancel')
  }

  return {
    innerValue,
    focused,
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
  }
}
