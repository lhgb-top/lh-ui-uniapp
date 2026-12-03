import { computed } from 'vue'
import {
  countHighlightHits,
  getHighlightAria,
  getHighlightClassNames,
  splitByKeywords,
} from '@lh-ui/share/core/highlight'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhHighlightSegment } from '@lh-ui/share/core/highlight'
import type { LhHighlightResolvedProps } from './types'

/**
 * Highlight 胶水层：share/core/highlight 纯函数组合
 *
 * 对应 plus 的 packages/components/highlight/src/index.vue 的 <script setup>。
 * 【uni-app 差异】无平台特化：切分（含大小写归一 / 最长匹配 / 截断）全部
 * 复用 share core 纯函数；视图侧把 Segment[] 渲染为 text 段循环。组件无事件。
 */
export function useLhHighlight(props: LhHighlightResolvedProps) {
  /** 内容 → 切分段（普通文本与命中关键词交替） */
  const segments = computed<LhHighlightSegment[]>(() =>
    splitByKeywords(props.content, props.keywords, {
      caseSensitive: props.caseSensitive,
      maxLength: props.maxLength,
    }),
  )

  const hitCount = computed(() => countHighlightHits(segments.value))

  const rootClasses = computed(() =>
    getHighlightClassNames({ hasHits: hitCount.value > 0 }),
  )

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  const ariaLabel = computed(() => getHighlightAria(props.highlightLabel, props.content))

  return {
    segments,
    hitCount,
    rootClasses,
    sxStyle,
    ariaLabel,
  }
}
