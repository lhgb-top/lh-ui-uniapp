import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  getNoticeBarAria,
  getNoticeBarClassNames,
  noticeRollDurationMs,
  resolveNoticeBarProps,
  shouldRollNotice,
  splitNoticeLines,
} from '@lh-ui/share/core/notice-bar'
import type { LhNoticeBarMode } from '@lh-ui/share/core/notice-bar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { getSingleLhRect } from '@/adapter/getRect'
import { lhlocale } from '@/adapter/locale'
import type { LhEmitFn } from '@/types/emit'
import type { LhNoticeBarResolvedProps } from './types'

/** MP 端帧步进间隔（setTimeout 口径，对齐 60fps 帧时长） */
export const LH_NOTICE_BAR_FRAME_MS = 16

/**
 * 滚动计划（纯函数，可单测）：由 core 的 shouldRollNotice 判定是否需要滚、
 * noticeRollDurationMs 换算一次循环时长；位移从容器右沿进（+containerWidth）、
 * 内容左沿出（-contentWidth），线性匀速。
 */
export interface LhNoticeBarRollPlan {
  /** 是否需要滚动 */
  rolling: boolean
  /** 起始位移 px（= 容器宽度，内容从右沿进入） */
  from: number
  /** 终止位移 px（= -内容宽度，内容从左沿离开） */
  to: number
  /** 一次循环时长 ms */
  duration: number
}

/** 构造滚动计划（几何全部来自 core 纯函数） */
export function buildNoticeRollPlan(
  mode: LhNoticeBarMode,
  contentWidth: number,
  containerWidth: number,
  speed?: number,
): LhNoticeBarRollPlan {
  if (!shouldRollNotice(mode, contentWidth, containerWidth)) {
    return { rolling: false, from: 0, to: 0, duration: 0 }
  }
  return {
    rolling: true,
    from: Math.max(containerWidth, 0),
    to: -Math.max(contentWidth, 0),
    duration: noticeRollDurationMs(contentWidth, containerWidth, speed),
  }
}

/** 实例唯一 id 序号（度量走 id 选择器，须实例唯一，同 lh-qrcode） */
let noticeBarSeq = 0

/**
 * NoticeBar 公告栏胶水层：share/core/notice-bar 纯函数组合
 *
 * 【滚动驱动（uni-app 差异）】
 * - H5 端 requestAnimationFrame 帧步进；MP 端无 CSS animation 帧步进
 *   可靠性，改由响应式位移 ref 驱动模板 transform（等价 setData 口径），
 *   计时器步进 16ms；
 * - 位移几何全部由 core 纯函数换算（shouldRollNotice /
 *   noticeRollDurationMs），本层只做时间线性插值；
 * - 多行文案（`\n` 分隔）逐条轮播：单条滚完换下一条循环。
 */
export function useLhNoticeBar(
  props: LhNoticeBarResolvedProps,
  emit: LhEmitFn<'close' | 'replay'>,
) {
  const instance = getCurrentInstance()
  const seq = noticeBarSeq++

  /** 视口节点 id（溢出隐藏容器，度量容器宽度） */
  const viewportId = `lh-notice-bar-viewport-${seq}`
  /** 内容节点 id（播报文案节点，度量内容宽度） */
  const contentId = `lh-notice-bar-content-${seq}`

  const resolved = computed(() => resolveNoticeBarProps(props))

  /** 是否已关闭（closeable 关闭后摘除，与 lh-alert 同款） */
  const closed = ref(false)

  /** 文案拆条（`\n` 分隔，去空行保序） */
  const lines = computed(() => splitNoticeLines(props.text))

  /** 当前播报条下标（多行逐条轮换） */
  const lineIndex = ref(0)

  /** 当前播报条文案（无文案时为空串，视口渲染空内容） */
  const currentLine = computed(() => {
    const list = lines.value
    if (list.length === 0) return ''
    return list[lineIndex.value % list.length] ?? ''
  })

  /** 滚动位移 px（0 = 静态；>0 内容在视口右沿外，<0 向左平移） */
  const rollOffset = ref(0)

  /** 根类名：lh-notice-bar + --rollable + --closeable */
  const rootClasses = computed(() =>
    getNoticeBarClassNames({
      mode: resolved.value.mode,
      closeable: resolved.value.closeable,
    }),
  )

  const sxStyle = computed(() => sxToStyle(props.sx ?? {}))

  /** 内容位移样式（MP 端由数据驱动，等价 setData） */
  const contentStyle = computed(() => ({
    transform: rollOffset.value === 0 ? 'none' : `translateX(${rollOffset.value}px)`,
  }))

  /** 根节点无障碍标签：播报文案本身即读屏内容（core 契约） */
  const ariaLabel = computed(() => getNoticeBarAria(props.text || undefined))

  /** 左侧通告图标无障碍名称（语言包 ariaLabels.announcement） */
  const iconAriaLabel = computed(() => {
    void lhlocale.version.value
    return lhlocale.t('ariaLabels.announcement', '公告')
  })

  /** 关闭按钮无障碍名称（语言包 ariaLabels.close） */
  const closeAriaLabel = computed(() => {
    void lhlocale.version.value
    return lhlocale.t('ariaLabels.close', '关闭')
  })

  // ── 滚动状态机（非响应式，驱动层内部使用） ─────────────────────
  let rolling = false
  let plan: LhNoticeBarRollPlan = { rolling: false, from: 0, to: 0, duration: 0 }
  let startedAt = 0
  let startTimer: ReturnType<typeof setTimeout> | undefined
  let frameTimer: ReturnType<typeof setTimeout> | undefined
  let rafId = 0

  function scheduleFrame(fn: () => void) {
    // H5 端优先 rAF 帧步进；不可用时回退计时器（MP 分支条件编译整体剔除）
    // #ifdef H5
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(fn)
      return
    }
    // #endif
    frameTimer = setTimeout(fn, LH_NOTICE_BAR_FRAME_MS)
  }

  function stopRolling() {
    rolling = false
    // #ifdef H5
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
    }
    rafId = 0
    // #endif
    if (frameTimer !== undefined) {
      clearTimeout(frameTimer)
      frameTimer = undefined
    }
  }

  /** 度量当前条几何并启动一轮滚动；不需要滚时静归位（几何全用 core 纯函数） */
  async function beginRoll(): Promise<void> {
    if (closed.value || instance == null) return
    let contentWidth = 0
    let containerWidth = 0
    try {
      const [viewport, content] = await Promise.all([
        getSingleLhRect(`#${viewportId}`, instance.proxy),
        getSingleLhRect(`#${contentId}`, instance.proxy),
      ])
      contentWidth = content.width
      containerWidth = viewport.width
    } catch {
      // 节点缺失（卸载竞态等）→ 保持零宽静态（初值），不抛错
    }
    plan = buildNoticeRollPlan(props.mode, contentWidth, containerWidth, props.speed)
    if (!plan.rolling) {
      rollOffset.value = 0
      return
    }
    startedAt = Date.now()
    rolling = true
    tick()
  }

  function tick(): void {
    if (!rolling || closed.value) return
    const elapsed = Date.now() - startedAt
    const progress = Math.min(elapsed / Math.max(plan.duration, 1), 1)
    rollOffset.value = Math.round(plan.from + (plan.to - plan.from) * progress)
    if (progress >= 1) {
      rolling = false
      // 本条播完：多行逐条轮换，单行循环重播
      if (lines.value.length > 1) {
        lineIndex.value = (lineIndex.value + 1) % lines.value.length
      }
      // 等内容 DOM 更新后重新度量本轮（文案变化 → 几何变化）
      void nextTick().then(() => beginRoll())
      return
    }
    scheduleFrame(tick)
  }

  /** 重启播报（文案 / 模式 / 速率变化，或 replay 交互） */
  function restart() {
    stopRolling()
    rollOffset.value = 0
    if (closed.value) return
    void beginRoll()
  }

  function handleClose() {
    closed.value = true
    stopRolling()
    emit('close')
  }

  function handleReplay() {
    emit('replay')
    restart()
  }

  // 文案 / 模式 / 速率变化 → 重新度量并重启（行下标归零）
  watch(
    () => [props.text, props.mode, props.speed, props.delay] as const,
    () => {
      lineIndex.value = 0
      restart()
    },
  )

  onMounted(() => {
    if (closed.value || lines.value.length === 0) return
    // 首播延迟（delay 默认 1000ms）+ 度量须在 onReady 之后（getRect 红线）
    startTimer = setTimeout(
      () => {
        startTimer = undefined
        void beginRoll()
      },
      Math.max(resolved.value.delay, 0),
    )
  })

  onBeforeUnmount(() => {
    stopRolling()
    if (startTimer !== undefined) {
      clearTimeout(startTimer)
      startTimer = undefined
    }
  })

  return {
    viewportId,
    contentId,
    closed,
    currentLine,
    rollOffset,
    rootClasses,
    sxStyle,
    contentStyle,
    ariaLabel,
    iconAriaLabel,
    closeAriaLabel,
    handleClose,
    handleReplay,
    beginRoll,
    restart,
  }
}
