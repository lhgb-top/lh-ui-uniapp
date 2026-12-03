/**
 * lh-pull-refresh 组件逻辑胶水（引 share core/pull-refresh 纯函数）
 *
 * scroll-view refresher 形态：状态机与文案派生全部消费 share core；
 * 本层把 refresherrefresh / refresherabort 等事件映射到状态机。
 */
import { computed, ref, watch } from 'vue'
import {
  getPullRefreshAria,
  getPullRefreshClassNames,
  resolvePullState,
} from '@lh-ui/share/core/pull-refresh'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { lhlocale } from '@/adapter/locale'
import type { LhEmitFn } from '@/types/emit'
import type { LhPullRefreshResolvedProps } from './types'

export interface LhPullRefreshEmits {
  /** 刷新态变化（触发 / 结束刷新回写，v-model 路径） */
  (e: 'update:modelValue', value: boolean): void
  /** 到顶触发刷新（使用方拉数据后置 modelValue=false） */
  (e: 'refresh'): void
}

export function useLhPullRefresh(
  props: LhPullRefreshResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'refresh'>,
) {
  /** refresher 下拉中位移（refresherpulling 事件 detail.deltaY） */
  const distance = ref(0)

  const state = computed(() =>
    resolvePullState(props.modelValue, distance.value, props.headHeight),
  )

  const refreshClass = computed(() => getPullRefreshClassNames(state.value).join(' '))

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  const refreshAria = computed(() => getPullRefreshAria({ state: state.value }))

  const headText = computed(() => {
    if (state.value === 'loading') return props.loadingText || lhlocale.t('pullRefresh.loading', '正在刷新…')
    if (state.value === 'loosing') return props.loosingText || lhlocale.t('pullRefresh.loosing', '释放即可刷新')
    if (state.value === 'success') return props.successText || lhlocale.t('pullRefresh.success', '刷新成功')
    return props.pullingText || lhlocale.t('pullRefresh.pulling', '下拉即可刷新')
  })

  /** scroll-view @refresherrefresh：到顶释放触发 */
  function onRefresherRefresh(): void {
    emit('update:modelValue', true)
    emit('refresh')
  }

  /** scroll-view @refresherpulling：下拉位移驱动状态机（deltaY 阻尼由端承载） */
  function onRefresherPulling(event: { detail?: { deltaY?: number } }): void {
    distance.value = Math.max(0, event.detail?.deltaY ?? 0)
  }

  /** scroll-view @refresherabort / @refresherrestore：复位位移 */
  function onRefresherReset(): void {
    distance.value = 0
  }

  /** 外部置 modelValue=false：复位位移（成功提示文案短暂可见） */
  watch(
    () => props.modelValue,
    (val, old) => {
      if (!val && old) distance.value = 0
    },
  )

  return {
    state,
    distance,
    refreshClass,
    sxStyle,
    refreshAria,
    headText,
    onRefresherRefresh,
    onRefresherPulling,
    onRefresherReset,
  }
}
