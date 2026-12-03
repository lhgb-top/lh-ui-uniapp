import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhFloatingPanel from '../../src/components/lh-floating-panel/lh-floating-panel.vue'

/** 从 style 属性里取出面板高度（px） */
function panelHeightOf(wrapper: ReturnType<typeof mount>): string {
  const style = (wrapper.find('.lh-floating-panel').element as HTMLElement).style
  return style.height
}

/** 在节点上发起一次头部拖拽（touchstart → touchmove → touchend） */
async function dragHeader(
  wrapper: ReturnType<typeof mount>,
  startY: number,
  moveY: number,
): Promise<void> {
  const header = wrapper.find('.lh-floating-panel__header')
  await header.trigger('touchstart', { touches: [{ clientY: startY }] })
  await header.trigger('touchmove', { touches: [{ clientY: moveY }] })
  await header.trigger('touchend', {})
}

describe('LhFloatingPanel', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('默认渲染：根类名 + 把手 + 默认锚点首档高度 + 无障碍标签', () => {
    const wrapper = mount(LhFloatingPanel)
    const root = wrapper.find('.lh-floating-panel')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('lh-floating-panel--content-draggable')
    expect(root.classes()).toContain('lh-floating-panel--safe-area')
    // 默认头部把手
    expect(wrapper.find('.lh-floating-panel__handle').exists()).toBe(true)
    // 默认锚点 [60, '40%']：视口 jsdom 默认 768 → 40% = 307.2，首档 = 60px
    expect(panelHeightOf(wrapper)).toBe('60px')
    // 无障碍：role=region + 档位兜底标签
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('aria-label')).toBe('悬浮面板 第 1 / 2 档')
  })

  it('自定义锚点：高度跟随声明的 px 档位', () => {
    const wrapper = mount(LhFloatingPanel, { props: { anchors: [120, 320, 560] } })
    expect(panelHeightOf(wrapper)).toBe('120px')
    expect(wrapper.find('.lh-floating-panel').attributes('aria-label')).toBe(
      '悬浮面板 第 1 / 3 档',
    )
  })

  it('触摸拖拽：跟手 heightChange → 松手吸附最近锚点并派发 change', async () => {
    const wrapper = mount(LhFloatingPanel, { props: { anchors: [100, 300, 500] } })
    // 拖拽中：--dragging 关过渡，高度跟手（startY 500 → moveY 300：100 + 200 = 300）
    const header = wrapper.find('.lh-floating-panel__header')
    await header.trigger('touchstart', { touches: [{ clientY: 500 }] })
    expect(wrapper.find('.lh-floating-panel').classes()).toContain('lh-floating-panel--dragging')
    await header.trigger('touchmove', { touches: [{ clientY: 300 }] })
    const heightEvents = wrapper.emitted('heightChange')
    expect(heightEvents).toEqual([[300]])
    // 松手：吸附到最近锚点（300 = 第 1 档）
    await header.trigger('touchend', {})
    expect(wrapper.emitted('update:modelValue')).toEqual([[1]])
    expect(wrapper.emitted('change')).toEqual([[1]])
    expect(wrapper.emitted('heightChange')!.at(-1)).toEqual([300])
    expect(panelHeightOf(wrapper)).toBe('300px')
    expect(wrapper.find('.lh-floating-panel').classes()).not.toContain(
      'lh-floating-panel--dragging',
    )
  })

  it('拖拽钳制：不超出最大锚点，越过即吸附最高档', async () => {
    const wrapper = mount(LhFloatingPanel, { props: { anchors: [100, 300, 500] } })
    await dragHeader(wrapper, 500, -1000)
    // 100 + (500 - (-1000)) = 1600 → 钳制到 500，吸附第 2 档
    expect(wrapper.emitted('change')).toEqual([[2]])
    expect(panelHeightOf(wrapper)).toBe('500px')
  })

  it('受控档位：modelValue 决定高度，外部推进同步', async () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [80, 400], modelValue: 1 },
    })
    expect(panelHeightOf(wrapper)).toBe('400px')
    await wrapper.setProps({ modelValue: 0 })
    expect(panelHeightOf(wrapper)).toBe('80px')
  })

  it('disabled：拖拽被切断，保留禁用修饰与 aria-disabled', async () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [100, 300], disabled: true },
    })
    await dragHeader(wrapper, 500, 300)
    expect(wrapper.emitted('heightChange')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.find('.lh-floating-panel').classes()).toContain('lh-floating-panel--disabled')
    expect(wrapper.find('.lh-floating-panel').attributes('aria-disabled')).toBe('true')
    expect(panelHeightOf(wrapper)).toBe('100px')
  })

  it('contentDraggable=false：内容区不接管拖拽，头部仍可拖', async () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [100, 300], contentDraggable: false },
    })
    const content = wrapper.find('.lh-floating-panel__content')
    await content.trigger('touchstart', { touches: [{ clientY: 500 }] })
    await content.trigger('touchmove', { touches: [{ clientY: 300 }] })
    await content.trigger('touchend', {})
    expect(wrapper.emitted('heightChange')).toBeUndefined()
    expect(wrapper.find('.lh-floating-panel').classes()).not.toContain(
      'lh-floating-panel--content-draggable',
    )
    // 头部拖拽照常
    await dragHeader(wrapper, 500, 300)
    expect(wrapper.emitted('change')).toEqual([[1]])
    expect(panelHeightOf(wrapper)).toBe('300px')
  })

  it('safeAreaInsetBottom=false：去掉安全区留白修饰', () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [100, 300], safeAreaInsetBottom: false },
    })
    expect(wrapper.find('.lh-floating-panel').classes()).not.toContain(
      'lh-floating-panel--safe-area',
    )
  })

  it('header 插槽：自定义头部替换默认把手', () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [100, 300] },
      slots: {
        header: '<view class="my-header">自定义头部</view>',
      },
    })
    expect(wrapper.find('.lh-floating-panel__handle').exists()).toBe(false)
    expect(wrapper.find('.my-header').text()).toBe('自定义头部')
    // 自定义头部仍是拖拽区
    expect(wrapper.find('.lh-floating-panel__header').exists()).toBe(true)
  })

  it('默认插槽：内容渲染在 __content', () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [100, 300] },
      slots: {
        default: '<view class="my-content">面板内容</view>',
      },
    })
    expect(wrapper.find('.lh-floating-panel__content .my-content').text()).toBe('面板内容')
  })

  it('customClass 与 sx 透传', () => {
    const wrapper = mount(LhFloatingPanel, {
      props: { anchors: [100, 300], customClass: 'my-panel', sx: { w: '90%' } },
    })
    const root = wrapper.find('.lh-floating-panel')
    expect(root.classes()).toContain('my-panel')
    expect((root.element as HTMLElement).style.width).toBe('90%')
  })
})
