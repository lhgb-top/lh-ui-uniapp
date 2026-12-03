import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhHighlight from '../../src/components/lh-highlight/lh-highlight.vue'

const content = 'lh-ui 是一个跨端组件库家族'

describe('LhHighlight', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认分段渲染：命中段 __mark + 普通段原样输出', () => {
    const wrapper = mount(LhHighlight, { props: { content, keywords: '跨端' } })
    expect(wrapper.find('.lh-highlight').exists()).toBe(true)
    const marks = wrapper.findAll('.lh-highlight__mark')
    expect(marks).toHaveLength(1)
    expect(marks[0].text()).toBe('跨端')
    // 普通段不命中 mark
    const texts = wrapper.findAll('text')
    expect(texts.map((t) => t.text()).join('')).toBe(content)
  })

  it('大小写归一（默认 caseSensitive=false）：LH-UI 与 lh-ui 都命中', () => {
    const wrapper = mount(LhHighlight, {
      props: { content: 'LH-UI 跨端组件库，lh-ui 家族', keywords: 'lh-ui' },
    })
    const marks = wrapper.findAll('.lh-highlight__mark')
    expect(marks).toHaveLength(2)
    // 命中段原样输出（保留源文本大小写）
    expect(marks[0].text()).toBe('LH-UI')
    expect(marks[1].text()).toBe('lh-ui')
    expect(wrapper.find('.lh-highlight').classes()).not.toContain('lh-highlight--plain')
  })

  it('caseSensitive=true：仅精确大小写命中', () => {
    const wrapper = mount(LhHighlight, {
      props: { content: 'LH-UI 跨端组件库，lh-ui 家族', keywords: 'lh-ui', caseSensitive: true },
    })
    const marks = wrapper.findAll('.lh-highlight__mark')
    expect(marks).toHaveLength(1)
    expect(marks[0].text()).toBe('lh-ui')
  })

  it('多关键词最长匹配：同位置取最长者切分', () => {
    const wrapper = mount(LhHighlight, {
      props: { content: '跨端组件库', keywords: ['跨端组件库', '组件库'] },
    })
    const marks = wrapper.findAll('.lh-highlight__mark')
    expect(marks).toHaveLength(1)
    expect(marks[0].text()).toBe('跨端组件库')
  })

  it('无命中：根节点 --plain 修饰、不渲染 mark', () => {
    const wrapper = mount(LhHighlight, { props: { content, keywords: '不存在的词' } })
    expect(wrapper.findAll('.lh-highlight__mark')).toHaveLength(0)
    expect(wrapper.find('.lh-highlight').classes()).toContain('lh-highlight--plain')
    expect(wrapper.text()).toBe(content)
  })

  it('highlightClass / highlightStyle 透传到命中段', () => {
    const wrapper = mount(LhHighlight, {
      props: {
        content,
        keywords: '跨端',
        highlightClass: 'my-mark',
        highlightStyle: 'color: #B87800;',
      },
    })
    const mark = wrapper.find('.lh-highlight__mark')
    expect(mark.classes()).toContain('my-mark')
    // jsdom 将 #B87800 归一为 rgb() 表示
    expect((mark.element as HTMLElement).style.color).toBe('rgb(184, 120, 0)')
  })

  it('maxLength：内容超长截断并追加 …（截断在切分前进行）', () => {
    const wrapper = mount(LhHighlight, {
      props: { content, keywords: '双血脉', maxLength: 10 },
    })
    // 前 10 字符内无关键词：整段普通文本 + 省略号，无命中
    expect(wrapper.findAll('.lh-highlight__mark')).toHaveLength(0)
    expect(wrapper.text()).toBe(content.slice(0, 10) + '…')
    // 关键词在截断范围内时仍命中
    const hit = mount(LhHighlight, {
      props: { content: '双血脉架构八仓齐发', keywords: '双血脉', maxLength: 10 },
    })
    expect(hit.find('.lh-highlight__mark').text()).toBe('双血脉')
  })

  it('无障碍标签：自定义优先 / 内容摘要兜底（前 40 字符）', () => {
    const custom = mount(LhHighlight, {
      props: { content, keywords: '跨端', highlightLabel: '高亮文本' },
    })
    expect(custom.attributes('aria-label')).toBe('高亮文本')
    const fallback = mount(LhHighlight, { props: { content: '一二三四五六' } })
    expect(fallback.attributes('aria-label')).toBe('一二三四五六')
  })

  it('customClass 与 sx 透传', () => {
    // sx 间距按 8px 倍率换算：mt: 1 → 8px
    const wrapper = mount(LhHighlight, {
      props: { content, keywords: '跨端', customClass: 'my-highlight', sx: { mt: 1 } },
    })
    const root = wrapper.find('.lh-highlight')
    expect(root.classes()).toContain('my-highlight')
    expect((root.element as HTMLElement).style.marginTop).toBe('8px')
  })
})
