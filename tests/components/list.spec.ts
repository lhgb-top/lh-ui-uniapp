import { describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhList from '../../src/components/lh-list/lh-list.vue'

describe('LhList', () => {
  it('渲染根类名与 aria-busy', () => {
    const wrapper = mount(LhList, { props: { ariaLabel: '订单列表' } })
    const root = wrapper.find('.lh-list')
    expect(root.exists()).toBe(true)
    expect(root.attributes('aria-label')).toBe('订单列表')
    expect(root.attributes('aria-busy')).toBe('false')
  })

  it('loading 态渲染 spinner 指示与 aria-busy', () => {
    const wrapper = mount(LhList, { props: { loading: true } })
    expect(wrapper.find('.lh-list').classes()).toContain('lh-list--loading')
    expect(wrapper.find('.lh-list').attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.lh-list__footer').exists()).toBe(true)
    expect(wrapper.find('.lh-spinner').exists()).toBe(true)
  })

  it('finished 态渲染语言包文案（没有更多了）与 finished 插槽优先', () => {
    const finished = mount(LhList, { props: { finished: true } })
    expect(finished.find('.lh-list').classes()).toContain('lh-list--finished')
    expect(finished.find('.lh-list__footer').text()).toBe('没有更多了')

    const custom = mount(LhList, {
      props: { finished: true },
      slots: { finished: '<em>到底啦</em>' },
    })
    expect(custom.find('.lh-list__footer').text()).toBe('到底啦')
  })

  it('error 态渲染重试入口，点击回写 update:error 并重发 load', async () => {
    const wrapper = mount(LhList, { props: { error: true } })
    expect(wrapper.find('.lh-list').classes()).toContain('lh-list--error')
    await wrapper.find('.lh-list__error').trigger('click')
    expect(wrapper.emitted('update:error')).toEqual([[false]])
    expect(wrapper.emitted('load')).toBeTruthy()
  })

  it('scroll-view lower-threshold 来自 offset；@scrolltolower 触发 load', async () => {
    const wrapper = mount(LhList, { props: { offset: 200 } })
    expect(wrapper.find('.lh-list__scroll').attributes('lower-threshold')).toBe('200')
    await wrapper.find('.lh-list__scroll').trigger('scrolltolower')
    expect(wrapper.emitted('load')).toHaveLength(1)
  })

  it('loading / finished / error 期间触底不重入', async () => {
    const wrapper = mount(LhList, { props: { loading: true } })
    await wrapper.find('.lh-list__scroll').trigger('scrolltolower')
    expect(wrapper.emitted('load')).toBeFalsy()

    await wrapper.setProps({ loading: false, finished: true })
    await wrapper.find('.lh-list__scroll').trigger('scrolltolower')
    expect(wrapper.emitted('load')).toBeFalsy()

    await wrapper.setProps({ finished: false, error: true })
    await wrapper.find('.lh-list__scroll').trigger('scrolltolower')
    expect(wrapper.emitted('load')).toBeFalsy()
  })

  it('height prop 映射滚动容器高度', () => {
    const px = mount(LhList, { props: { height: 260 } })
    expect(px.find('.lh-list__scroll').attributes('style')).toContain('height: 260px')

    const percent = mount(LhList, { props: { height: '50%' } })
    expect(percent.find('.lh-list__scroll').attributes('style')).toContain('height: 50%')

    const none = mount(LhList, { props: {} })
    expect(none.find('.lh-list__scroll').attributes('style')).toBeUndefined()
  })

  it('customClass 透传到根节点', () => {
    const wrapper = mount(LhList, { props: { customClass: 'my-list' } })
    expect(wrapper.find('.lh-list').classes()).toContain('my-list')
  })
})
