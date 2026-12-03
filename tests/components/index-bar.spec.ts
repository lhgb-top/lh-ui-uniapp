import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhIndexBar from '../../src/components/lh-index-bar/lh-index-bar.vue'
import LhIndexBarItem from '../../src/components/lh-index-bar-item/lh-index-bar-item.vue'

/**
 * jsdom 无布局：为侧栏 / 内容区 / 锚点分别桩出 getBoundingClientRect。
 * 度量口径：offset = anchorTop - contentTop + scrollTop
 * 锚点 A/B/C 基准 top 为 10/210/510，内容区 top 10 → offset 0/200/500；
 * 锚点 top 随内容 scrollTop 上移（模拟真实布局，度量与 scrollTop 无关）。
 */
function mockRects(): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const base = { left: 0, right: 0, bottom: 0, width: 28, height: 0, x: 0, y: 0, toJSON() {} }
    if (this.classList.contains('lh-index-bar__sidebar')) {
      return { ...base, top: 100, height: 260 }
    }
    if (this.classList.contains('lh-index-bar__content')) {
      return { ...base, top: 10, height: 600, width: 300 }
    }
    if (this.hasAttribute('data-lh-index-anchor')) {
      const key = this.getAttribute('data-lh-index-anchor')
      const baseTop = key === 'A' ? 10 : key === 'B' ? 210 : key === 'C' ? 510 : 10
      const scrolled = this.closest('.lh-index-bar__content')?.scrollTop ?? 0
      return { ...base, top: baseTop - scrolled, height: 30, width: 300 }
    }
    return { ...base, top: 0 }
  })
}

function mountBar(props: Record<string, unknown> = {}) {
  return mount(
    {
      template: `
        <lh-index-bar :index-list="['A', 'B', 'C']" @select="onSelect">
          <lh-index-bar-group v-for="key in ['A', 'B', 'C']" :key="key" :index="key">
            <lh-index-bar-item>{{ key }}组条目</lh-index-bar-item>
          </lh-index-bar-group>
        </lh-index-bar>
      `,
      data: () => ({ selected: '' }),
      methods: {
        onSelect(this: { selected: string }, index: string) {
          this.selected = index
        },
      },
    },
    { props },
  )
}

describe('LhIndexBar', () => {
  beforeEach(() => {
    mockRects()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('默认渲染 A-Z 26 项侧栏', () => {
    const wrapper = mount(LhIndexBar)
    const indexes = wrapper.findAll('.lh-index-bar__index')
    expect(indexes).toHaveLength(26)
    expect(indexes[0].text()).toBe('A')
    expect(indexes[25].text()).toBe('Z')
  })

  it('自定义 indexList 渲染对应项；空数组无侧栏', () => {
    const wrapper = mount(LhIndexBar, { props: { indexList: ['一', '二', '三'] } })
    expect(wrapper.findAll('.lh-index-bar__index')).toHaveLength(3)
    const empty = mount(LhIndexBar, { props: { indexList: [] } })
    expect(empty.find('.lh-index-bar__sidebar').exists()).toBe(false)
  })

  it('渲染分组锚点与条目（group / item 子件）', () => {
    const wrapper = mountBar()
    const anchors = wrapper.findAll('[data-lh-index-anchor]')
    expect(anchors.map((a) => a.text())).toEqual(['A', 'B', 'C'])
    expect(wrapper.findAll('.lh-index-bar__item').map((i) => i.text())).toEqual([
      'A组条目',
      'B组条目',
      'C组条目',
    ])
  })

  it('点击侧栏项触发 select 并切换 scroll-into-view 锚点', async () => {
    const wrapper = mountBar()
    const bar = wrapper.findComponent({ name: 'LhIndexBar' })
    const content = wrapper.find('.lh-index-bar__content')
    const before = content.attributes('scroll-into-view') ?? ''
    const indexes = wrapper.findAll('.lh-index-bar__index')
    await indexes[2].trigger('click')
    expect(bar.emitted('select')).toEqual([['C']])
    const after = content.attributes('scroll-into-view') ?? ''
    expect(after).not.toBe(before)
    expect(after).toContain('anchor-C')
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.lh-index-bar__index')[2].classes()).toContain(
      'lh-index-bar__index--active',
    )
  })

  it('scroll 事件：scroll-spy 换算激活分组', async () => {
    const wrapper = mountBar()
    const content = wrapper.find('.lh-index-bar__content')
    const el = content.element as HTMLDivElement
    // 同步设元素 scrollTop（锚点 rect mock 据此上移，与真实布局一致）；
    // jsdom 的 scroll 是 UIEvent（detail 被强转），改派发 CustomEvent 携带 detail
    el.scrollTop = 250
    el.dispatchEvent(new CustomEvent('scroll', { detail: { scrollTop: 250 }, bubbles: true }))
    // onScroll 异步度量（await 微任务）后写 active
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()
    const anchors = wrapper.findAll('.lh-index-bar__anchor')
    expect(anchors[1].classes()).toContain('lh-index-bar__anchor--active')
    expect(wrapper.findAll('.lh-index-bar__index')[1].classes()).toContain(
      'lh-index-bar__index--active',
    )
  })

  it('触摸侧栏：start/move 实时换算并显示提示气泡，end 隐藏', async () => {
    const wrapper = mountBar()
    const bar = wrapper.findComponent({ name: 'LhIndexBar' })
    const sidebar = wrapper.find('.lh-index-bar__sidebar')
    await sidebar.trigger('touchstart', { touches: [{ clientY: 100 }] })
    expect(wrapper.find('.lh-index-bar__toast').text()).toBe('A')
    expect(bar.emitted('select')).toEqual([['A']])
    await sidebar.trigger('touchmove', { touches: [{ clientY: 200 }] })
    expect(wrapper.find('.lh-index-bar__toast').text()).toBe('B')
    expect(bar.emitted('select')).toEqual([['A'], ['B']])
    await sidebar.trigger('touchend')
    expect(wrapper.find('.lh-index-bar__toast').exists()).toBe(false)
  })

  it('触摸越界不换算（保留上一命中）', async () => {
    const wrapper = mountBar()
    const bar = wrapper.findComponent({ name: 'LhIndexBar' })
    const sidebar = wrapper.find('.lh-index-bar__sidebar')
    await sidebar.trigger('touchstart', { touches: [{ clientY: 50 }] })
    expect(wrapper.find('.lh-index-bar__toast').exists()).toBe(false)
    expect(bar.emitted('select')).toBeUndefined()
  })

  it('highlightColor 自定义高亮色作用于激活索引项', async () => {
    const wrapper = mountBar({ highlightColor: '#f00' })
    const indexes = wrapper.findAll('.lh-index-bar__index')
    await indexes[1].trigger('click')
    // jsdom 归一化颜色值
    expect((indexes[1].element as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
  })

  it('sticky=true 根节点带吸顶修饰', () => {
    const wrapper = mountBar()
    expect(wrapper.find('.lh-index-bar').classes()).toContain('lh-index-bar--sticky')
    const flat = mountBar({ sticky: false })
    expect(flat.find('.lh-index-bar').classes()).not.toContain('lh-index-bar--sticky')
  })

  it('IndexBarItem disabled 加禁用修饰类', () => {
    const disabled = mount(LhIndexBarItem, { props: { disabled: true } })
    expect(disabled.find('.lh-index-bar__item').classes()).toContain('lh-index-bar__item--disabled')
    const plain = mount(LhIndexBarItem)
    expect(plain.find('.lh-index-bar__item').classes()).not.toContain(
      'lh-index-bar__item--disabled',
    )
  })
})
