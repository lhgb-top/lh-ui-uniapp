import { describe, expect, it, vi, afterEach } from 'vitest'
import { mount } from '../mount'
import LhCountdown from '../../src/components/lh-countdown/lh-countdown.vue'

describe('LhCountdown', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染根类名与 role=timer 可达名称', () => {
    const wrapper = mount(LhCountdown, { props: { modelValue: 65_000 } })
    const root = wrapper.find('.lh-countdown')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('timer')
    expect(root.attributes('aria-label')).toBeTruthy()
    expect(root.classes()).not.toContain('lh-countdown--disabled')
  })

  it('受控直显：渲染 HH:mm:ss 各段（__value / __sep）', () => {
    // 1 小时 1 分 5 秒
    const wrapper = mount(LhCountdown, { props: { modelValue: 3_665_000 } })
    const values = wrapper.findAll('.lh-countdown__value')
    expect(values).toHaveLength(3)
    expect(values[0].text()).toBe('01')
    expect(values[1].text()).toBe('01')
    expect(values[2].text()).toBe('05')
    const seps = wrapper.findAll('.lh-countdown__sep')
    expect(seps[0].text()).toBe(':')
    expect(seps[1].text()).toBe(':')
  })

  it('受控直显外部推进后显示同步', async () => {
    const wrapper = mount(LhCountdown, { props: { modelValue: 10_000 } })
    await wrapper.setProps({ modelValue: 8_000 })
    const values = wrapper.findAll('.lh-countdown__value')
    expect(values[2].text()).toBe('08')
  })

  it('非受控自走：time 起步递减，归零触发 finish', async () => {
    vi.useFakeTimers()
    const wrapper = mount(LhCountdown, { props: { time: 2_000 } })
    vi.advanceTimersByTime(1_000)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('change')).toBeTruthy()
    vi.advanceTimersByTime(1_500)
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('finish')).toHaveLength(1)
  })

  it('自定义格式：DD 天 + 毫秒段', () => {
    // 1 天 0 小时 0 分 1 秒 500 毫秒
    const wrapper = mount(LhCountdown, {
      props: { modelValue: 86_401_500, format: 'DD天HH:mm:ss.S' },
    })
    const values = wrapper.findAll('.lh-countdown__value')
    expect(values[0].text()).toBe('01')
    expect(values[4].text()).toBe('500')
    expect(wrapper.find('.lh-countdown__sep').text()).toBe('天')
  })

  it('disabled 灰化类', () => {
    expect(
      mount(LhCountdown, { props: { modelValue: 1_000, disabled: true } }).classes(),
    ).toContain('lh-countdown--disabled')
  })
})
