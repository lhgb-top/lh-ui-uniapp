import { describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhCarousel from '../../src/components/lh-carousel/lh-carousel.vue'

const items = ['一', '二', '三']

describe('LhCarousel', () => {
  it('渲染根类名与 dots 数量（items 数据驱动）', () => {
    const wrapper = mount(LhCarousel, { props: { items } })
    expect(wrapper.find('.lh-carousel').exists()).toBe(true)
    expect(wrapper.findAll('.lh-carousel__dot')).toHaveLength(3)
  })

  it('items 为空时不渲染指示器', () => {
    const wrapper = mount(LhCarousel, { props: { items: [] } })
    expect(wrapper.find('.lh-carousel__indicator').exists()).toBe(false)
  })

  it('默认激活第一颗 dot；current 推进后激活位跟随', async () => {
    const wrapper = mount(LhCarousel, { props: { items } })
    const dots = wrapper.findAll('.lh-carousel__dot')
    expect(dots[0].classes()).toContain('lh-carousel__dot--active')

    await wrapper.setProps({ modelValue: 2 })
    expect(dots[2].classes()).toContain('lh-carousel__dot--active')
    expect(dots[0].classes()).not.toContain('lh-carousel__dot--active')
  })

  it('swiper @change 回写：emit change 与 update:modelValue（受控）', async () => {
    const wrapper = mount(LhCarousel, { props: { items, modelValue: 0 } })
    await wrapper.find('swiper').trigger('change', { detail: { current: 1 } })
    expect(wrapper.emitted('change')).toEqual([[1]])
    expect(wrapper.emitted('update:modelValue')).toEqual([[1]])
    expect(wrapper.findAll('.lh-carousel__dot')[1].classes()).toContain(
      'lh-carousel__dot--active',
    )
  })

  it('swiper 同值 change 回发不重复 emit（编程 current 的回声短路）', async () => {
    const wrapper = mount(LhCarousel, { props: { items, modelValue: 0 } })
    await wrapper.setProps({ modelValue: 1 })
    await wrapper.find('swiper').trigger('change', { detail: { current: 1 } })
    expect(wrapper.emitted('change')).toBeFalsy()
  })

  it('非受控：change 仍对外广播但不 emit update:modelValue', async () => {
    const wrapper = mount(LhCarousel, { props: { items } })
    await wrapper.find('swiper').trigger('change', { detail: { current: 2 } })
    expect(wrapper.emitted('change')).toEqual([[2]])
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
  })

  it('点击 dot 跳页（含循环取模）', async () => {
    const wrapper = mount(LhCarousel, { props: { items } })
    const dots = wrapper.findAll('.lh-carousel__dot')
    await dots[2].trigger('click')
    expect(wrapper.emitted('change')).toEqual([[2]])

    // loop 默认开：从尾页再点首颗 dot 后 :current 回绕（0）
    await wrapper.setProps({ modelValue: 2 })
    await dots[0].trigger('click')
    expect(wrapper.emitted('change')!.at(-1)).toEqual([0])
  })

  it('disabled 灰化且点击 dot 无效', async () => {
    const wrapper = mount(LhCarousel, { props: { items, disabled: true } })
    expect(wrapper.find('.lh-carousel').classes()).toContain('lh-carousel--disabled')
    await wrapper.findAll('.lh-carousel__dot')[1].trigger('click')
    expect(wrapper.emitted('change')).toBeFalsy()
  })

  it('indicator none 不渲染指示器；overlay 位置上根类带修饰', () => {
    const none = mount(LhCarousel, { props: { items, indicator: 'none' } })
    expect(none.find('.lh-carousel__indicator').exists()).toBe(false)

    const overlay = mount(LhCarousel, { props: { items, indicatorPosition: 'overlay' } })
    expect(overlay.find('.lh-carousel').classes()).toContain('lh-carousel--indicator-overlay')
  })

  it('customClass 透传到根节点', () => {
    const wrapper = mount(LhCarousel, { props: { items, customClass: 'my-carousel' } })
    expect(wrapper.find('.lh-carousel').classes()).toContain('my-carousel')
  })
})
