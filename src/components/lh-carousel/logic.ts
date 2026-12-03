/**
 * lh-carousel 组件逻辑胶水（引 share core/carousel 纯函数）
 *
 * 原生 swiper 封装形态：页序数学（归一 / 循环取模 / autoplay 推进）全部复用
 * share core/carousel；本层只做 swiper prop 映射（current / autoplay / interval /
 * circular）与 @change 回写收口。自绘 dots 的类名走 share 的 getCarouselDotClassNames。
 */
import { computed, ref, watch } from 'vue'
import {
  getCarouselAria,
  getCarouselClassNames,
  getCarouselDotClassNames,
  nextPageIndex,
  normalizePageIndex,
} from '@lh-ui/share/core/carousel'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhEmitFn } from '@/types/emit'
import type { LhCarouselResolvedProps } from './types'

export interface LhCarouselEmits {
  /** 受控页序号（v-model 事件） */
  (e: 'update:modelValue', value: number): void
  /** 页面切换（含 autoplay / 手指 / 编程 current 三来源） */
  (e: 'change', value: number): void
}

/** swiper autoplay 关闭时 interval 的占位值（不参与行为，仅满足 prop 类型） */
const LH_CAROUSEL_INTERVAL_FALLBACK = 3000

export function useLhCarousel(
  props: LhCarouselResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'change'>,
) {
  /** 页数：items 数据驱动（本端唯一页内容来源，见 types.ts 平台差异登记） */
  const count = computed(() => (props.items ?? []).length)

  const current = ref(normalizePageIndex(props.modelValue ?? 0, count.value, props.loop))

  const carouselClass = computed(() =>
    getCarouselClassNames({
      indicator: props.indicator,
      indicatorPosition: props.indicatorPosition,
      disabled: props.disabled,
    }).join(' '),
  )

  const rootStyle = computed(() => ({ height: `${props.height}px`, ...sxToStyle(props.sx ?? {}) }))

  const ariaAttrs = computed(() =>
    getCarouselAria({ label: props.ariaLabel, current: current.value, count: count.value }),
  )

  // ── swiper prop 映射 ────────────────────────────────────────────────
  const autoplayEnabled = computed(
    () => !props.disabled && !!props.autoplay && props.autoplay > 0 && count.value > 1,
  )

  const autoplayInterval = computed(() =>
    props.autoplay && props.autoplay > 0 ? props.autoplay : LH_CAROUSEL_INTERVAL_FALLBACK,
  )

  const circularEnabled = computed(() => !!props.loop && count.value > 1)

  /** 自绘 dots（indicator !== 'none' 且有页时渲染） */
  const showDots = computed(() => props.indicator !== 'none' && count.value > 0)

  const dots = computed(() =>
    Array.from({ length: count.value }, (_, index) => ({
      index,
      classes: getCarouselDotClassNames(index === current.value).join(' '),
    })),
  )

  // ── 页序收口（core 数学 + emit） ────────────────────────────────────
  function isControlled(): boolean {
    return props.modelValue !== undefined
  }

  function commit(index: number): void {
    if (index === current.value) return
    current.value = index
    emit('change', index)
    if (isControlled()) emit('update:modelValue', index)
  }

  /**
   * swiper @change 回写：手指拖动 / autoplay / 外部 :current 驱动三来源统一从这里进。
   * 编程设置 current 后 swiper 会回发同值 change，commit 同值短路不会重复 emit。
   */
  function onSwiperChange(event: { detail?: { current?: number } }): void {
    const next = event?.detail?.current
    if (typeof next !== 'number') return
    commit(normalizePageIndex(next, count.value, props.loop))
  }

  function goTo(index: number): void {
    if (props.disabled) return
    commit(normalizePageIndex(index, count.value, props.loop))
  }

  function go(direction: 1 | -1): void {
    if (props.disabled || count.value === 0) return
    const target = nextPageIndex(current.value, count.value, props.loop, direction)
    if (target !== null) commit(target)
  }

  watch(
    () => props.modelValue,
    (value) => {
      if (value !== undefined) current.value = normalizePageIndex(value, count.value, props.loop)
    },
  )

  // items 增删后当前页重新归一（防止越界页序残留）
  watch(count, () => {
    current.value = normalizePageIndex(current.value, count.value, props.loop)
  })

  return {
    count,
    current,
    carouselClass,
    rootStyle,
    ariaAttrs,
    autoplayEnabled,
    autoplayInterval,
    circularEnabled,
    showDots,
    dots,
    onSwiperChange,
    goTo,
    go,
  }
}
