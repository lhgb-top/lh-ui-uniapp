/**
 * lh-list 组件逻辑胶水（引 share core/list 纯函数）
 *
 * 状态机归一（error 优先）与类名 / aria 全部消费 share core/list；触底由
 * scroll-view 的 @scrolltolower 承接（事件即触底，本层只做状态门防重入）。
 * finished 文案走 share 语言包 list.finished（lhlocale 单例）。
 */
import { computed, nextTick, onMounted, ref } from 'vue'
import { getCurrentInstance } from 'vue'
import {
  getListAria,
  getListClassNames,
  resolveListShowEmpty,
  resolveListState,
} from '@lh-ui/share/core/list'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getSingleLhRect } from '@/adapter/getRect'
import { lhlocale } from '@/adapter/locale'
import type { LhEmitFn } from '@/types/emit'
import type { LhListResolvedProps } from './types'

export interface LhListEmits {
  /** 触底（使用方拉数据后改 loading / finished） */
  (e: 'load'): void
  /** 重试点击回写（error 受控清零；清零后重新触底检查） */
  (e: 'update:error', value: boolean): void
}

export function useLhList(props: LhListResolvedProps, emit: LhEmitFn<'load' | 'update:error'>) {
  const state = computed(() =>
    resolveListState({ loading: props.loading, finished: props.finished, error: props.error }),
  )

  const listClass = computed(() =>
    getListClassNames(state.value).join(' '),
  )

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 滚动容器高度（height prop 直传 scroll-view） */
  const scrollStyle = computed(() => {
    const height = props.height
    if (height === undefined) return undefined
    return { height: typeof height === 'number' ? `${height}px` : height }
  })

  const ariaAttrs = computed(() =>
    getListAria({ label: props.ariaLabel, state: state.value }),
  )
  const ariaLabelText = computed(() => ariaAttrs.value['aria-label'])
  const ariaBusy = computed(() => state.value === 'loading')

  /**
   * 内容有无：内容计数不可得（MP 端拿不到默认插槽子节点清单，登记平台差异），
   * 保守传 false → empty 块不自动渲染；H5 端可量内容高度，为 0 视为无内容。
   */
  const hasContent = ref<boolean | null>(null)

  const showEmpty = computed(() =>
    resolveListShowEmpty(state.value, props.emptyText, hasContent.value),
  )

  const finishedText = computed(() => lhlocale.t('list.finished', '没有更多了'))
  const errorText = computed(() => lhlocale.t('list.error', '加载失败，点击重试'))

  // ── 触底与补查 ─────────────────────────────────────────────────────
  /** scroll-view @scrolltolower：事件即触底，状态门防重入（loading / finished / error 不重入） */
  function onScrollToLower(): void {
    if (state.value === 'idle') emit('load')
  }

  /** error 重试：清零受控标记并直接重发 load（使用方拉数据后自行改 loading） */
  function retry(): void {
    emit('update:error', false)
    emit('load')
  }

  /**
   * immediateCheck：挂载后量一次内容高度，不足一屏（≤ 容器高）即触发 load。
   * 度量失败（节点未就绪 / 测试环境无布局）保守跳过，不误触发。
   */
  async function checkContentFits(): Promise<void> {
    if (!props.immediateCheck) return
    await nextTick()
    try {
      const scope = getCurrentInstance()?.proxy ?? null
      const [container, content] = await Promise.all([
        getSingleLhRect('.lh-list__scroll', scope),
        getSingleLhRect('.lh-list__content', scope),
      ])
      hasContent.value = content.height > 0
      if (content.height <= container.height && state.value === 'idle') emit('load')
    } catch {
      // 度量不可得：保持现状（首屏即满屏场景由使用方自行触发）
    }
  }

  onMounted(() => {
    void checkContentFits()
  })

  return {
    state,
    listClass,
    sxStyle,
    scrollStyle,
    ariaLabelText,
    ariaBusy,
    showEmpty,
    finishedText,
    errorText,
    onScrollToLower,
    retry,
  }
}
