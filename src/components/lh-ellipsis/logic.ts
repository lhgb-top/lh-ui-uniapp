import { computed, ref } from 'vue'
import {
  clampEllipsisRows,
  getEllipsisAria,
  getEllipsisClassNames,
  getEllipsisClampStyle,
  normalizeEllipsisPosition,
  resolveEllipsisExpanded,
  truncateMiddle,
} from '@lh-ui/share/core/ellipsis'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { lhlocale } from '@/adapter/locale'
import type { LhEmitFn } from '@/types/emit'
import type { LhEllipsisResolvedProps } from './types'

/**
 * Ellipsis 胶水层：share/core/ellipsis 纯函数组合
 *
 * 对应 plus 的 packages/components/ellipsis/src/index.vue 的 <script setup>。
 * 【uni-app 差异】无平台特化：line-clamp 由各端 CSS 引擎承担，JS 截断与
 * 状态换算全部复用 share core 纯函数；事件经 emits 抛出（模板侧由
 * triggerEvent 机制转发为组件事件）。
 */
export function useLhEllipsis(
  props: LhEllipsisResolvedProps,
  emit: LhEmitFn<'update:expanded' | 'change' | 'clickAction'>,
) {
  // 依赖响应式版本号：切换语言时触发重渲染
  const t = (path: string, fallback?: string) => {
    void lhlocale.version.value
    return lhlocale.t(path, fallback)
  }

  /** 非受控内部展开态 */
  const internal = ref(false)
  const isExpanded = computed(() => resolveEllipsisExpanded(props.expanded, internal.value))

  const position = computed(() => normalizeEllipsisPosition(props.position))

  const rootClasses = computed(() =>
    getEllipsisClassNames({ position: position.value, expanded: isExpanded.value }),
  )
  const clampStyle = computed(() =>
    getEllipsisClampStyle({ position: position.value, rows: props.rows }),
  )
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /**
   * middle 位置（仅单行）：JS 截断保留首尾 8 字符，中段省略号；
   * end 位置走 CSS line-clamp，内容原样渲染。
   */
  const displayText = computed(() => {
    if (position.value !== 'middle' || isExpanded.value) return props.content ?? ''
    return truncateMiddle(props.content ?? '', 8, 8)
  })

  const actionLabel = computed(() => {
    if (props.actionText) return props.actionText
    return isExpanded.value
      ? t('ellipsis.collapse', '收起')
      : t('ellipsis.expand', '展开')
  })

  const ariaLabel = computed(() => getEllipsisAria(props.ellipsisLabel, props.content))

  function onActionClick(): void {
    const next = !isExpanded.value
    internal.value = next
    emit('update:expanded', next)
    emit('change', next)
    emit('clickAction')
  }

  return {
    isExpanded,
    rootClasses,
    clampStyle,
    sxStyle,
    displayText,
    actionLabel,
    ariaLabel,
    onActionClick,
    clampRows: computed(() => clampEllipsisRows(props.rows)),
  }
}
