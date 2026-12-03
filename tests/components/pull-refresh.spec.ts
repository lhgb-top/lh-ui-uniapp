import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhPullRefresh from '../../src/components/lh-pull-refresh/lh-pull-refresh.vue'

describe('LhPullRefresh', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('渲染根类名与默认提示文案（idle）', () => {
    const wrapper = mount(LhPullRefresh)
    expect(wrapper.find('.lh-pull-refresh').exists()).toBe(true)
    expect(wrapper.find('.lh-pull-refresh__text').text()).toBe('下拉即可刷新')
  })

  it('loading 态渲染语言包文案与修饰类', () => {
    const wrapper = mount(LhPullRefresh, { props: { modelValue: true } })
    expect(wrapper.find('.lh-pull-refresh').classes()).toContain('lh-pull-refresh--loading')
    expect(wrapper.find('.lh-pull-refresh__text').text()).toBe('正在刷新…')
  })

  it('refresherrefresh：触发 refresh 与 update:modelValue(true)', async () => {
    const wrapper = mount(LhPullRefresh)
    await wrapper.find('.lh-pull-refresh__scroll').trigger('refresherrefresh')
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    expect(wrapper.emitted('refresh')).toHaveLength(1)
  })

  it('refresherpulling：下拉位移驱动 loosing 状态', async () => {
    const wrapper = mount(LhPullRefresh, { props: { headHeight: 50 } })
    const scroll = wrapper.find('.lh-pull-refresh__scroll')
    await scroll.trigger('refresherpulling', { detail: { deltaY: 70 } })
    expect(wrapper.find('.lh-pull-refresh').classes()).toContain('lh-pull-refresh--loosing')
    const head = wrapper.find('.lh-pull-refresh__head')
    expect((head.element as HTMLElement).style.height).toBe('70px')
  })

  it('refresherpulling：位移不足保持 pulling', async () => {
    const wrapper = mount(LhPullRefresh, { props: { headHeight: 50 } })
    await wrapper.find('.lh-pull-refresh__scroll').trigger('refresherpulling', { detail: { deltaY: 20 } })
    expect(wrapper.find('.lh-pull-refresh').classes()).toContain('lh-pull-refresh--pulling')
  })

  it('refresherabort / restore：复位位移', async () => {
    const wrapper = mount(LhPullRefresh, { props: { headHeight: 50 } })
    const scroll = wrapper.find('.lh-pull-refresh__scroll')
    await scroll.trigger('refresherpulling', { detail: { deltaY: 70 } })
    await scroll.trigger('refresherabort')
    expect(wrapper.find('.lh-pull-refresh').classes()).not.toContain('lh-pull-refresh--loosing')
  })

  it('禁用：refresher-enabled=false', () => {
    const wrapper = mount(LhPullRefresh, { props: { disabled: true } })
    expect(wrapper.find('.lh-pull-refresh__scroll').attributes('refresher-enabled')).toBe('false')
  })

  it('外部 modelValue=false：复位位移', async () => {
    const wrapper = mount(LhPullRefresh, { props: { modelValue: true, headHeight: 50 } })
    const scroll = wrapper.find('.lh-pull-refresh__scroll')
    await scroll.trigger('refresherpulling', { detail: { deltaY: 70 } })
    await wrapper.setProps({ modelValue: false })
    expect(wrapper.find('.lh-pull-refresh').classes()).not.toContain('lh-pull-refresh--loading')
  })

  it('head 插槽自定义 + 默认插槽透传', () => {
    const wrapper = mount(LhPullRefresh, {
      slots: {
        head: '<span class="custom-head">自定义</span>',
        default: '<div class="custom-content">内容</div>',
      },
    })
    expect(wrapper.find('.custom-head').exists()).toBe(true)
    expect(wrapper.find('.custom-content').exists()).toBe(true)
  })

  it('aria-busy 反映刷新中', () => {
    const idle = mount(LhPullRefresh)
    expect(idle.find('.lh-pull-refresh').attributes('aria-busy')).toBe('false')
    const loading = mount(LhPullRefresh, { props: { modelValue: true } })
    expect(loading.find('.lh-pull-refresh').attributes('aria-busy')).toBe('true')
  })
})
