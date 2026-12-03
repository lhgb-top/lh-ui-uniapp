import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhWatermark from '../../src/components/lh-watermark/lh-watermark.vue'

/**
 * jsdom 无布局：桩 getBoundingClientRect 给根节点 300×200，
 * 使 CSS 网格平铺换算（layoutWatermarkCells）可计算。
 */
function mockRects(): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const base = { left: 0, right: 300, bottom: 200, width: 300, height: 200, x: 0, y: 0, toJSON() {} }
    if (this.classList.contains('lh-watermark')) {
      return { ...base, top: 0 }
    }
    return { ...base, top: 0, width: 0, height: 0, right: 0, bottom: 0 }
  })
}

/** 等异步度量（measureRoot 的 Promise）冲刷 */
async function flush(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 30))
}

describe('LhWatermark', () => {
  beforeEach(() => {
    mockRects()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('渲染根类名 + 平铺单元（content 模式）', async () => {
    const wrapper = mount(LhWatermark, { props: { content: 'lh-ui 家族' } })
    await flush()
    expect(wrapper.find('.lh-watermark').exists()).toBe(true)
    const cells = wrapper.findAll('.lh-watermark__cell')
    // 300×200 容器，tile = 估算尺寸 + gap；至少铺出一行
    expect(cells.length).toBeGreaterThan(0)
    expect(wrapper.find('.lh-watermark__cell-text').text()).toContain('lh-ui 家族')
    // 无障碍
    expect(wrapper.find('.lh-watermark__cells').attributes('aria-hidden')).toBe('true')
    expect(wrapper.attributes('aria-label')).toBe('水印')
  })

  it('平铺单元内联定位带 left/top', async () => {
    await flush()
    const wrapper = mount(LhWatermark, { props: { content: '家印' } })
    await flush()
    const first = wrapper.find('.lh-watermark__cell').element as HTMLElement
    expect(first.style.left).toContain('px')
    expect(first.style.top).toBe('0px')
  })

  it('容器样式变量：旋转 / 不透明度 / 字号', async () => {
    await flush()
    const wrapper = mount(LhWatermark, {
      props: { content: '家印', rotate: -30, opacity: 0.2, fontSize: 18 },
    })
    await flush()
    const cells = wrapper.find('.lh-watermark__cells').element as HTMLElement
    expect(cells.style.getPropertyValue('--lh-watermark-rotate')).toBe('-30deg')
    expect(cells.style.opacity).toBe('0.2')
    expect(cells.style.getPropertyValue('--lh-watermark-font-size')).toBe('18px')
    expect(cells.style.zIndex).toBe('100')
  })

  it('fontColor 透传为 CSS 变量', async () => {
    await flush()
    const wrapper = mount(LhWatermark, {
      props: { content: '家印', fontColor: '#f00' },
    })
    await flush()
    const cells = wrapper.find('.lh-watermark__cells').element as HTMLElement
    expect(cells.style.getPropertyValue('--lh-watermark-color')).toBe('#f00')
  })

  it('disabled：不渲染平铺层 + --disabled 修饰', () => {
    const disabled = mount(LhWatermark, { props: { content: '家印', disabled: true } })
    expect(disabled.find('.lh-watermark__cells').exists()).toBe(false)
    expect(disabled.find('.lh-watermark').classes()).toContain('lh-watermark--disabled')
  })

  it('内容 / 图片均未传：不渲染平铺层', () => {
    const wrapper = mount(LhWatermark)
    expect(wrapper.find('.lh-watermark__cells').exists()).toBe(false)
  })

  it('image 模式：渲染 image 单元', async () => {
    await flush()
    const wrapper = mount(LhWatermark, { props: { image: '/logo.png' } })
    await flush()
    const img = wrapper.find('.lh-watermark__cell-img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('/logo.png')
  })

  it('fullscreen：根节点 fixed 定位修饰', () => {
    const wrapper = mount(LhWatermark, { props: { content: '家印', fullscreen: true } })
    expect(wrapper.find('.lh-watermark').classes()).toContain('lh-watermark--fullscreen')
  })

  it('slot 内容透传（水印叠加其上）', () => {
    const wrapper = mount(LhWatermark, {
      props: { content: '家印' },
      slots: { default: '<view class="protected">受保护内容</view>' },
    })
    expect(wrapper.find('.protected').exists()).toBe(true)
    expect(wrapper.text()).toContain('受保护内容')
  })

  it('props 变化后重算单元（watch 驱动）', async () => {
    const wrapper = mount(LhWatermark, { props: { content: '家印', gapX: 200 } })
    const before = wrapper.findAll('.lh-watermark__cell').length
    await wrapper.setProps({ gapX: 400 })
    const after = wrapper.findAll('.lh-watermark__cell').length
    // 间距变大 → 单元数更少或相等
    expect(after).toBeLessThanOrEqual(before)
  })
})
