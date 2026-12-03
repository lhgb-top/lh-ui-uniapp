import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhEllipsis from '../../src/components/lh-ellipsis/lh-ellipsis.vue'

const longText = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备'

describe('LhEllipsis', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('渲染根类名与文本内容（end 位置默认单行 line-clamp）', () => {
    const wrapper = mount(LhEllipsis, { props: { content: longText } })
    expect(wrapper.find('.lh-ellipsis').exists()).toBe(true)
    const text = wrapper.find('.lh-ellipsis__text')
    expect(text.text()).toBe(longText)
    expect((text.element as HTMLElement).style.getPropertyValue('--lh-ellipsis-rows')).toBe('1')
    expect(wrapper.find('.lh-ellipsis__action').exists()).toBe(false)
  })

  it('rows / 非法值：CSS 变量规范化', async () => {
    const wrapper = mount(LhEllipsis, { props: { content: longText, rows: 3 } })
    const text = wrapper.find('.lh-ellipsis__text')
    expect((text.element as HTMLElement).style.getPropertyValue('--lh-ellipsis-rows')).toBe('3')
    await wrapper.setProps({ rows: 0 })
    expect((text.element as HTMLElement).style.getPropertyValue('--lh-ellipsis-rows')).toBe('1')
  })

  it('middle 位置：JS 截断首尾 8 字符 + 中段省略号', () => {
    const wrapper = mount(LhEllipsis, { props: { content: longText, position: 'middle' } })
    const text = wrapper.find('.lh-ellipsis__text')
    expect(text.text()).toContain('…')
    expect(text.text().startsWith('lh-ui 是')).toBe(true)
    expect(wrapper.find('.lh-ellipsis').classes()).toContain('lh-ellipsis--middle')
    // middle 位置不设 line-clamp 变量
    expect(
      (text.element as HTMLElement).style.getPropertyValue('--lh-ellipsis-rows'),
    ).toBe('')
  })

  it('middle 位置：短于阈值不截断', () => {
    const wrapper = mount(LhEllipsis, { props: { content: '短文本', position: 'middle' } })
    expect(wrapper.find('.lh-ellipsis__text').text()).toBe('短文本')
  })

  it('expandable：渲染 action + 点击切换（非受控）', async () => {
    const wrapper = mount(LhEllipsis, { props: { content: longText, expandable: true } })
    const action = wrapper.find('.lh-ellipsis__action')
    expect(action.exists()).toBe(true)
    expect(action.text()).toBe('展开')
    expect(action.attributes('aria-expanded')).toBe('false')

    await action.trigger('click')
    expect(wrapper.emitted('change')).toEqual([[true]])
    expect(wrapper.emitted('update:expanded')).toEqual([[true]])
    expect(action.text()).toBe('收起')
    expect(action.attributes('aria-expanded')).toBe('true')

    await action.trigger('click')
    expect(wrapper.emitted('change')).toEqual([[true], [false]])
  })

  it('受控模式：expanded 传入时由使用方控制', async () => {
    const wrapper = mount(LhEllipsis, {
      props: { content: longText, expandable: true, expanded: false },
    })
    const action = wrapper.find('.lh-ellipsis__action')
    expect(action.attributes('aria-expanded')).toBe('false')
    await action.trigger('click')
    // 受控：setProps 前保持 false
    expect(action.attributes('aria-expanded')).toBe('false')
    await wrapper.setProps({ expanded: true })
    expect(action.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.lh-ellipsis').classes()).toContain('lh-ellipsis--expanded')
  })

  it('actionText 自定义文案不随展开态切换', async () => {
    const wrapper = mount(LhEllipsis, {
      props: { content: longText, expandable: true, actionText: '更多' },
    })
    const action = wrapper.find('.lh-ellipsis__action')
    expect(action.text()).toBe('更多')
    await action.trigger('click')
    expect(action.text()).toBe('更多')
  })

  it('无障碍标签：自定义优先 / 内容摘要兜底', () => {
    const custom = mount(LhEllipsis, { props: { content: longText, ellipsisLabel: '详情' } })
    expect(custom.attributes('aria-label')).toBe('详情')
    const fallback = mount(LhEllipsis, { props: { content: '一二三四五六' } })
    expect(fallback.attributes('aria-label')).toBe('一二三四五六')
  })

  it('customClass 与 sx 透传', () => {
    // sx 间距按 8px 倍率换算：mt: 1 → 8px
    const wrapper = mount(LhEllipsis, {
      props: { content: longText, customClass: 'my-ellipsis', sx: { mt: 1 } },
    })
    expect(wrapper.find('.lh-ellipsis').classes()).toContain('my-ellipsis')
    expect((wrapper.find('.lh-ellipsis').element as HTMLElement).style.marginTop).toBe('8px')
  })
})
