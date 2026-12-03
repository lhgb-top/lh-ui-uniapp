import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhSearch from '../../src/components/lh-search/lh-search.vue'

describe('LhSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('渲染根类名（默认 round）与 input 元素', () => {
    const wrapper = mount(LhSearch, { props: { placeholder: '请输入关键词' } })
    const root = wrapper.find('.lh-search')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('lh-search--round')
    expect(wrapper.find('.lh-search__input').exists()).toBe(true)
  })

  it('square 形态修饰', () => {
    const wrapper = mount(LhSearch, { props: { shape: 'square' } })
    expect(wrapper.find('.lh-search').classes()).toContain('lh-search--square')
  })

  it('输入经防抖合并回写 update:modelValue', async () => {
    const wrapper = mount(LhSearch)
    const input = wrapper.find('.lh-search__input')
    await input.trigger('input', { detail: { value: '口' } })
    await input.trigger('input', { detail: { value: '口红' } })
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    vi.advanceTimersByTime(300)
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['口红'])
  })

  it('confirm-type=search 的 @confirm 提交 search 事件', async () => {
    const wrapper = mount(LhSearch)
    const input = wrapper.find('.lh-search__input')
    await input.trigger('input', { detail: { value: '口红' } })
    await input.trigger('confirm', { detail: { value: '口红' } })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.emitted('search')![0]).toEqual(['口红'])
  })

  it('清除按钮：有值且可交互才显示，点击清空并回写', async () => {
    const wrapper = mount(LhSearch, { props: { modelValue: '口红' } })
    expect(wrapper.find('.lh-search__clear').exists()).toBe(true)
    await wrapper.find('.lh-search__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })

  it('clearable=false 不显示清除按钮', () => {
    const wrapper = mount(LhSearch, { props: { modelValue: '口红', clearable: false } })
    expect(wrapper.find('.lh-search__clear').exists()).toBe(false)
  })

  it('禁用态不显示清除且带修饰类', () => {
    const wrapper = mount(LhSearch, { props: { modelValue: '口红', disabled: true } })
    expect(wrapper.find('.lh-search').classes()).toContain('lh-search--disabled')
    expect(wrapper.find('.lh-search__clear').exists()).toBe(false)
  })

  it('只读态不显示清除按钮', () => {
    const wrapper = mount(LhSearch, { props: { modelValue: '口红', readonly: true } })
    expect(wrapper.find('.lh-search__clear').exists()).toBe(false)
  })

  it('cancelText 传入才渲染取消按钮并回调', async () => {
    const wrapper = mount(LhSearch, { props: { cancelText: '取消' } })
    expect(wrapper.find('.lh-search__action').exists()).toBe(true)
    await wrapper.find('.lh-search__action').trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)

    const noCancel = mount(LhSearch)
    expect(noCancel.find('.lh-search__action').exists()).toBe(false)
  })

  it('maxLength 截断输入', async () => {
    const wrapper = mount(LhSearch, { props: { maxLength: 5 } })
    await wrapper.find('.lh-search__input').trigger('input', { detail: { value: '1234567890' } })
    vi.advanceTimersByTime(300)
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['12345'])
  })

  it('aria-label 兜底取 placeholder', () => {
    const wrapper = mount(LhSearch, { props: { placeholder: '搜索商品' } })
    expect(wrapper.find('.lh-search').attributes('aria-label')).toBe('搜索商品')
  })

  it('focus / blur 事件与聚焦修饰', async () => {
    const wrapper = mount(LhSearch)
    const input = wrapper.find('.lh-search__input')
    await input.trigger('focus')
    expect(wrapper.find('.lh-search').classes()).toContain('lh-search--focused')
    expect(wrapper.emitted('focus')).toHaveLength(1)
    await input.trigger('blur')
    expect(wrapper.find('.lh-search').classes()).not.toContain('lh-search--focused')
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })
})
