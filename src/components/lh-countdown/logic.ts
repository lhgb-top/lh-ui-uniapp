/**
 * lh-countdown 组件逻辑胶水（引 share core/countdown 纯函数）
 *
 * 墙钟差值驱动（后台切换不漂移）；受控直显（modelValue 传入不自驱动），
 * 非受控（time + autoStart）走 setInterval ticker。segments 供模板逐段渲染
 * （令牌段 __value / 字面量段 __sep），values 是各令牌的本位展示值。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  computeRemaining,
  formatCountdown,
  getCountdownAria,
  getCountdownClassNames,
  parseCountdownFormat,
} from '@lh-ui/share/core/countdown'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhEmitFn } from '@/types/emit'
import type { LhCountdownResolvedProps } from './types'

export interface LhCountdownEmits {
  /** 受控直显（2.7/uniapp 的 v-model 事件） */
  (e: 'update:modelValue', value: number): void
  /** 剩余毫秒变化（非受控每步回调） */
  (e: 'change', value: number): void
  /** 倒计时归零 */
  (e: 'finish'): void
}

const TOKENS = new Set(['DD', 'HH', 'mm', 'ss', 'S'])

export function isCountdownToken(seg: string): boolean {
  return TOKENS.has(seg)
}

export function useLhCountdown(
  props: LhCountdownResolvedProps,
  emit: LhEmitFn<'update:modelValue' | 'change' | 'finish'>,
) {
  const segments = computed(() => parseCountdownFormat(props.format))

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 显示值（受控直显 modelValue；非受控由 ticker 推进） */
  const remaining = ref(props.modelValue ?? props.time ?? 0)

  const countdownClass = computed(() =>
    getCountdownClassNames({ disabled: props.disabled }).join(' '),
  )

  const formatted = computed(() => formatCountdown(remaining.value, props.format))

  const values = computed<Record<string, string>>(() => {
    // 各令牌取本位值：与 core formatCountdown 的口径完全一致
    const clamped = Number.isFinite(remaining.value) && remaining.value > 0
      ? Math.floor(remaining.value)
      : 0
    const hasDays = props.format.includes('DD')
    const pad = (n: number, width = 2) => String(n).padStart(width, '0')
    return {
      DD: pad(Math.floor(clamped / 86_400_000)),
      HH: pad(hasDays ? Math.floor(clamped / 3_600_000) % 24 : Math.floor(clamped / 3_600_000)),
      mm: pad(Math.floor(clamped / 60_000) % 60),
      ss: pad(Math.floor(clamped / 1_000) % 60),
      S: pad(clamped % 1000, 3),
    }
  })

  const ariaLabelText = computed(() => {
    const aria = getCountdownAria({ label: props.ariaLabel, formatted: formatted.value })
    return aria['aria-label']
  })

  // ── 非受控驱动（墙钟差值） ─────────────────────────────────────────
  let endAt = 0
  let pausedRemaining = 0
  let timer: ReturnType<typeof setInterval> | null = null

  function isControlled(): boolean {
    return props.modelValue !== undefined
  }

  function step(): void {
    const next = computeRemaining(endAt, Date.now())
    remaining.value = next
    emit('change', next)
    if (next <= 0) {
      stopTicker()
      emit('finish')
    }
  }

  function startTicker(): void {
    if (timer !== null || isControlled() || props.disabled) return
    const interval = props.millisecond ? 16 : 250
    timer = setInterval(step, interval)
    step()
  }

  function stopTicker(): void {
    if (timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }

  /** 开始 / 恢复（非受控模式；pausedRemaining 为 0 时按 time 重新起算） */
  function start(): void {
    if (isControlled() || props.disabled) return
    const base = pausedRemaining > 0 ? pausedRemaining : (props.time ?? 0)
    endAt = Date.now() + base
    pausedRemaining = 0
    startTicker()
  }

  /** 暂停（记住剩余，供恢复） */
  function pause(): void {
    if (isControlled()) return
    pausedRemaining = Math.max(0, endAt - Date.now())
    stopTicker()
  }

  /** 重置：回到 time 总时长，autoStart 时立即重启 */
  function reset(): void {
    if (isControlled()) return
    stopTicker()
    pausedRemaining = 0
    remaining.value = props.time ?? 0
    emit('change', remaining.value)
    if (props.autoStart) start()
  }

  watch(
    () => props.modelValue,
    (value) => {
      if (value !== undefined) {
        stopTicker()
        remaining.value = value
      }
    },
  )

  onMounted(() => {
    if (!isControlled() && props.autoStart && !props.disabled) start()
  })

  onBeforeUnmount(stopTicker)

  return {
    segments,
    isToken: isCountdownToken,
    values,
    sxStyle,
    countdownClass,
    ariaLabelText,
    remaining,
    start,
    pause,
    reset,
  }
}
