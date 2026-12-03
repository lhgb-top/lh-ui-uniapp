import { computed, getCurrentInstance, onBeforeUnmount, ref } from 'vue'
import {
  getIndexBarAria,
  getIndexBarItemClassNames,
  hitIndexBar,
  isActiveIndex,
  normalizeIndexList,
  resolveActiveIndex,
  type LhIndexBarGroupOffset,
} from '@lh-ui/share/core/index-bar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getLhRect } from '@/adapter/getRect'
import { LH_IS_H5 } from '@/adapter/platform'
import type { LhEmitFn } from '@/types/emit'
import type { LhIndexBarResolvedProps } from './types'

/** 锚点 id 前缀（实例隔离，避免同页多组件撞 id） */
let indexBarUidSeq = 0

/**
 * IndexBar 胶水层：share/core/index-bar 纯函数组合
 *
 * 对应 plus 的 packages/components/index-bar/src/index.vue 的 <script setup>。
 * 【uni-app 差异】滚动载体是组件自渲染的 scroll-view：
 * - 定位：scroll-into-view 属性驱动（H5 经 uni-h5 走 scrollIntoView，
 *   MP 走原生锚点 id），侧栏点击 / 触摸只换算目标 id。
 * - scroll-spy：scroll 事件 detail.scrollTop 驱动 + 异步度量锚点偏移
 *   （H5 同步 DOM、MP createSelectorQuery，统一经 getLhRect adapter）。
 */
export function useLhIndexBar(
  props: LhIndexBarResolvedProps,
  emit: LhEmitFn<'select'>,
) {
  const instance = getCurrentInstance()
  const uid = `lh-index-bar-${++indexBarUidSeq}`

  const active = ref('')
  const toastVisible = ref(false)
  const toastIndex = ref('')
  const scrollIntoView = ref('')

  const list = computed(() => normalizeIndexList(props.indexList ?? undefined))
  const barClasses = computed(() =>
    [
      'lh-index-bar',
      ...(props.sticky ? ['lh-index-bar--sticky'] : []),
    ].join(' '),
  )
  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))
  const barAria = computed(() => getIndexBarAria())

  /** 度量中的守卫：scroll 高频触发时跳过重叠度量 */
  let measuring = false

  /** 锚点 id（scroll-into-view 入参，不带 #） */
  function anchorId(index: string): string {
    return `${uid}-anchor-${index}`
  }

  /** 测量各分组锚点相对滚动内容顶部的偏移（按 offset 升序） */
  async function measureGroups(scrollTop: number): Promise<LhIndexBarGroupOffset[]> {
    const groups: LhIndexBarGroupOffset[] = []

    // H5：组件根节点下同步 DOM 度量（不经 adapter 的 document 查询，
    // 未挂载到文档的测试场景也能量到）
    if (LH_IS_H5) {
      const root = (instance?.proxy?.$el as HTMLElement | null) ?? null
      const content = root?.querySelector<HTMLElement>('.lh-index-bar__content') ?? null
      if (!content) return groups
      const cRect = content.getBoundingClientRect()
      content.querySelectorAll<HTMLElement>('[data-lh-index-anchor]').forEach((el) => {
        const key = el.getAttribute('data-lh-index-anchor') ?? ''
        if (!key) return
        // 视口相对 rect 换算回内容相对偏移：anchorTop - contentTop + scrollTop
        groups.push({ index: key, offset: el.getBoundingClientRect().top - cRect.top + scrollTop })
      })
      return groups.sort((a, b) => a.offset - b.offset)
    }

    // MP：无同步 DOM API，SelectorQuery 经 adapter（scope 限本组件）
    try {
      const anchorRects = (await getLhRect('.lh-index-bar__anchor', {
        all: true,
        scope: instance?.proxy ?? null,
      })) as Array<{ top: number }>
      const contentRect = (await getLhRect('.lh-index-bar__content', {
        scope: instance?.proxy ?? null,
      })) as { top: number }
      anchorRects.forEach((rect, i) => {
        // MP 无 data 属性读取路径：锚点索引自 list 前提下按 DOM 顺序对齐
        const key = list.value[i]
        if (!key) return
        groups.push({ index: key, offset: rect.top - contentRect.top + scrollTop })
      })
    } catch {
      // 节点未渲染 / 已销毁时跳过（与 H5 未命中同义）
    }
    return groups.sort((a, b) => a.offset - b.offset)
  }

  /** scroll 事件：换算激活分组（重叠度量守卫） */
  async function onScroll(event: { detail: { scrollTop: number } }): Promise<void> {
    const scrollTop = event.detail.scrollTop
    if (measuring) return
    measuring = true
    try {
      const groups = await measureGroups(scrollTop)
      active.value = resolveActiveIndex(groups, scrollTop, props.stickyOffsetTop)
    } finally {
      measuring = false
    }
  }

  /** 定位到指定索引的分组锚点（scroll-into-view 驱动） */
  function scrollToIndex(key: string): void {
    if (!list.value.includes(key)) return
    active.value = key
    scrollIntoView.value = anchorId(key)
  }

  /** 索引项点击 */
  function onSelectIndex(key: string): void {
    scrollToIndex(key)
    emit('select', key)
  }

  /** 触摸换算（start/move 共用：返回命中索引或 null） */
  function hitFromTouch(event: TouchEvent | { touches: Array<{ clientY: number }> }): string | null {
    const touch = event.touches[0]
    if (!touch) return null
    const sidebar =
      typeof document !== 'undefined'
        ? (instance?.proxy?.$el as HTMLElement | null)?.querySelector('.lh-index-bar__sidebar')
        : null
    if (!sidebar) return null
    return hitIndexBar(list.value, touch.clientY, sidebar.getBoundingClientRect())
  }

  function onTouchStart(event: TouchEvent): void {
    const hit = hitFromTouch(event)
    if (hit === null) return
    toastVisible.value = true
    toastIndex.value = hit
    scrollToIndex(hit)
    emit('select', hit)
  }

  function onTouchMove(event: TouchEvent): void {
    const hit = hitFromTouch(event)
    if (hit === null || toastIndex.value === hit) return
    toastIndex.value = hit
    scrollToIndex(hit)
    emit('select', hit)
  }

  function onTouchEnd(): void {
    toastVisible.value = false
  }

  function getItemClasses(key: string): string {
    return getIndexBarItemClassNames(isActiveIndex(active.value, key)).join(' ')
  }

  function getItemStyle(key: string): Record<string, string> {
    if (props.highlightColor && isActiveIndex(active.value, key)) {
      return { color: props.highlightColor }
    }
    return {}
  }

  onBeforeUnmount(() => {
    toastVisible.value = false
  })

  return {
    uid,
    active,
    list,
    barClasses,
    sxStyle,
    barAria,
    toastVisible,
    toastIndex,
    scrollIntoView,
    anchorId,
    onScroll,
    onSelectIndex,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    getItemClasses,
    getItemStyle,
    scrollToIndex,
  }
}
