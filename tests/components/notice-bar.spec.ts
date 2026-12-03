import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhNoticeBar from '../../src/components/lh-notice-bar/lh-notice-bar.vue'
import {
  buildNoticeRollPlan,
  LH_NOTICE_BAR_FRAME_MS,
} from '../../src/components/lh-notice-bar/logic'
import { getSingleLhRect } from '@/adapter/getRect'

vi.mock('@/adapter/getRect', () => ({
  getLhRect: vi.fn(),
  getSingleLhRect: vi.fn(),
}))

const mockedGetSingleLhRect = vi.mocked(getSingleLhRect)

/** 造一台「容器 100px / 内容 300px」的溢出度量（shouldRollNotice 命中） */
function mockOverflowRects() {
  mockedGetSingleLhRect.mockImplementation(async (selector: string) => {
    if (selector.includes('viewport'))
      return { top: 0, left: 0, width: 100, height: 20, right: 100, bottom: 20 }
    return { top: 0, left: 0, width: 300, height: 20, right: 300, bottom: 20 }
  })
}

describe('LhNoticeBar', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mockedGetSingleLhRect.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('渲染根类名、默认通告图标与文案（mode=roll 加 --rollable）', () => {
    const wrapper = mount(LhNoticeBar, { props: { text: 'lh-ui 公告' } })
    const root = wrapper.find('.lh-notice-bar')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('lh-notice-bar--rollable')
    // 默认左侧通告图标（bell），图标节点带语言包无障碍名称
    const icon = wrapper.find('.lh-notice-bar__icon')
    expect(icon.exists()).toBe(true)
    expect(icon.attributes('aria-label')).toBe('公告')
    expect(wrapper.find('.lh-notice-bar__content').text()).toBe('lh-ui 公告')
    // 无障碍：播报文案本身即读屏内容（getNoticeBarAria core 契约）
    expect(root.attributes('aria-label')).toBe('lh-ui 公告')
  })

  it('mode=none 静止：无 --rollable 类', () => {
    const wrapper = mount(LhNoticeBar, { props: { text: '静止公告', mode: 'none' } })
    expect(wrapper.find('.lh-notice-bar').classes()).not.toContain('lh-notice-bar--rollable')
  })

  it('closeable 渲染关闭按钮，点击抛 close 并摘除节点', async () => {
    const wrapper = mount(LhNoticeBar, {
      props: { text: '可关闭公告', closeable: true },
    })
    const close = wrapper.find('.lh-notice-bar__close')
    expect(close.exists()).toBe(true)
    expect(close.attributes('aria-label')).toBe('关闭')
    expect(wrapper.find('.lh-notice-bar').classes()).toContain('lh-notice-bar--closeable')
    await close.trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.find('.lh-notice-bar').exists()).toBe(false)
  })

  it('点击内容抛 replay（重新播报交互）', async () => {
    const wrapper = mount(LhNoticeBar, { props: { text: '点我重播' } })
    await wrapper.find('.lh-notice-bar__viewport').trigger('click')
    expect(wrapper.emitted('replay')).toHaveLength(1)
    // 组件仍渲染（replay 不关闭）
    expect(wrapper.find('.lh-notice-bar').exists()).toBe(true)
  })

  it('多行文案逐条轮播首帧：拆条 + 首条渲染（splitNoticeLines core 契约）', () => {
    const wrapper = mount(LhNoticeBar, {
      props: { text: '第一条\n\n第二条\n第三条' },
    })
    expect(wrapper.find('.lh-notice-bar__content').text()).toBe('第一条')
  })

  it('left-icon 空串隐藏左侧图标', () => {
    const wrapper = mount(LhNoticeBar, {
      props: { text: '无图标', leftIcon: '' },
    })
    expect(wrapper.find('.lh-notice-bar__icon').exists()).toBe(false)
  })

  it('滚动计划纯函数（buildNoticeRollPlan）：mode / 容器未知 / 溢出 / 未溢出', () => {
    // mode=none 永不滚
    expect(buildNoticeRollPlan('none', 300, 100)).toEqual({
      rolling: false,
      from: 0,
      to: 0,
      duration: 0,
    })
    // 内容未溢出（<= 容器）不滚
    expect(buildNoticeRollPlan('roll', 80, 100).rolling).toBe(false)
    // 内容宽度未知（<=0）不滚（shouldRollNotice core 口径）
    expect(buildNoticeRollPlan('roll', 0, 100).rolling).toBe(false)
    // 溢出：from=容器宽、to=-内容宽，时长=(内容+容器)/速率（noticeRollDurationMs core 契约）
    const plan = buildNoticeRollPlan('roll', 300, 100, 60)
    expect(plan.rolling).toBe(true)
    expect(plan.from).toBe(100)
    expect(plan.to).toBe(-300)
    expect(plan.duration).toBe(Math.ceil((400 / 60) * 1000))
    // speed<=0 回退默认速率 60
    expect(buildNoticeRollPlan('roll', 300, 100, 0).duration).toBe(Math.ceil((400 / 60) * 1000))
  })

  it('滚动驱动：delay 后度量溢出 → 帧步进位移推进', async () => {
    mockOverflowRects()
    const wrapper = mount(LhNoticeBar, {
      props: { text: '长文案'.repeat(30), delay: 1000, speed: 60 },
    })
    // 首播延迟 1000ms 前不滚动（位移态为 none）
    await vi.advanceTimersByTimeAsync(500)
    expect(
      (wrapper.find('.lh-notice-bar__content').element as HTMLElement).style.transform,
    ).not.toMatch(/translateX/)
    // 延迟到点 → 度量两节点 → 启动滚动，位移从 100px 起逐帧推进（< 起始值即证明运动）
    await vi.advanceTimersByTimeAsync(700)
    const transform = (wrapper.find('.lh-notice-bar__content').element as HTMLElement).style
      .transform
    expect(transform).toMatch(/translateX\(-?\d+px\)/)
    const offset = Number(/translateX\((-?\d+)px\)/.exec(transform)?.[1])
    expect(offset).toBeLessThan(100)
    // 两节点均以实例唯一 id 被度量（getSingleLhRect 口径）
    expect(mockedGetSingleLhRect).toHaveBeenCalledWith(
      expect.stringContaining('lh-notice-bar-viewport'),
      expect.anything(),
    )
    expect(mockedGetSingleLhRect).toHaveBeenCalledWith(
      expect.stringContaining('lh-notice-bar-content'),
      expect.anything(),
    )
  })

  it('未溢出（内容短于容器）时静态居左，不启动滚动', async () => {
    mockedGetSingleLhRect.mockImplementation(async (selector: string) => {
      if (selector.includes('viewport'))
        return { top: 0, left: 0, width: 300, height: 20, right: 300, bottom: 20 }
      return { top: 0, left: 0, width: 80, height: 20, right: 80, bottom: 20 }
    })
    const wrapper = mount(LhNoticeBar, { props: { text: '短文案', delay: 0 } })
    await vi.advanceTimersByTimeAsync(100)
    const transform = (wrapper.find('.lh-notice-bar__content').element as HTMLElement).style
      .transform
    expect(transform).not.toMatch(/translateX/)
  })

  it('MP 端帧步进口径：16ms 计时器常量对齐帧时长', () => {
    expect(LH_NOTICE_BAR_FRAME_MS).toBe(16)
  })
})
