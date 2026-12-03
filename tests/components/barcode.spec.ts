import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '../mount'
import LhBarcode from '../../src/components/lh-barcode/lh-barcode.vue'
import {
  buildBarcodeDrawParams,
  buildBarcodeEncodeResult,
  LH_BARCODE_BG_FALLBACK,
  LH_BARCODE_COLOR_FALLBACK,
  resolveBarcodeBgColor,
  resolveBarcodeColor,
} from '../../src/components/lh-barcode/logic'
import { getLhCanvas2d } from '@/adapter/canvas'
import { countBarcodeDarkModules, encodeBarcode } from '@lh-ui/share/core/barcode'

vi.mock('@/adapter/canvas', () => ({
  getLhCanvas2d: vi.fn(),
}))

const mockedGetCanvas2d = vi.mocked(getLhCanvas2d)

/** 构造记录型 canvas 2d 上下文 mock（jsdom 无 canvas 实现，按 lh-qrcode 既有口径） */
function createMockCtx() {
  const records: Array<{ op: string; args?: number[]; value?: unknown }> = []
  const ctx = {
    clearRect(...args: number[]) {
      records.push({ op: 'clearRect', args })
    },
    set fillStyle(v: unknown) {
      records.push({ op: 'fillStyle', value: v })
    },
    fillRect(...args: number[]) {
      records.push({ op: 'fillRect', args })
    },
  }
  return { ctx, records }
}

/** 装上 mock canvas 句柄（H5 口径：cssWidth/cssHeight 已是逻辑像素） */
function mockCanvasHandle(width: number, height: number) {
  const { ctx, records } = createMockCtx()
  mockedGetCanvas2d.mockResolvedValue({
    canvas: {},
    ctx,
    cssWidth: width,
    cssHeight: height,
    dpr: 1,
  })
  return { records }
}

/** 浮点数组逐项断言（cell 换算为非整除浮点） */
function expectClose(actual: number[], expected: number[]) {
  expect(actual).toHaveLength(expected.length)
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i]!, 10))
}

describe('LhBarcode', () => {
  beforeEach(() => {
    // 默认无 canvas 上下文（jsdom 无 canvas 实现）：取节点失败时降级空态 + 告警
    mockedGetCanvas2d.mockReset()
    mockedGetCanvas2d.mockResolvedValue(null)
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('默认视图状态：根类名 + canvas 节点 + 无障碍属性', () => {
    const wrapper = mount(LhBarcode, { props: { value: 'lh-ui' } })
    const root = wrapper.find('.lh-barcode')
    expect(root.exists()).toBe(true)
    const canvas = wrapper.find('.lh-barcode__canvas')
    expect(canvas.exists()).toBe(true)
    expect(canvas.attributes('type')).toBe('2d')
    // 无障碍：role=img，可达名称 = 语言包「条形码」+ 编码内容
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('条形码：lh-ui')
  })

  it('CODE128 编码：画布宽 = 模块总数 × 2，可读数字 = 原文', () => {
    const wrapper = mount(LhBarcode, { props: { value: 'lh-ui', showText: true } })
    const result = encodeBarcode('lh-ui', { type: 'CODE128', margin: 10 })
    const canvas = wrapper.find('.lh-barcode__canvas').element as HTMLElement
    expect(canvas.style.width).toBe(`${result.modules * 2}px`)
    expect(canvas.style.height).toBe('64px')
    expect(wrapper.find('.lh-barcode__text').text()).toBe('lh-ui')
  })

  it('canvas 绘制：背景全幅 + 条模块逐段，fillRect 计数 = 深色模块数 + 1', async () => {
    const result = encodeBarcode('lh-ui', { type: 'CODE128', margin: 10 })
    const handle = mockCanvasHandle(result.modules * 2, 64)
    mount(LhBarcode, { props: { value: 'lh-ui' } })
    await nextTick()
    await nextTick()
    expect(mockedGetCanvas2d).toHaveBeenCalledTimes(1)
    const fills = handle.records.filter((r) => r.op === 'fillRect').map((r) => r.args!)
    // 背景 1 幅 + 深色模块数（countBarcodeDarkModules core 契约）
    expect(fills).toHaveLength(countBarcodeDarkModules(result) + 1)
    // 首个 fillRect 为背景全幅（画布逻辑尺寸）
    expectClose(fills[0]!, [0, 0, result.modules * 2, 64])
    // 填充色顺序：背景色 → 前景色（令牌字面量兜底）
    const styles = handle.records.filter((r) => r.op === 'fillStyle').map((r) => r.value)
    expect(styles).toEqual([LH_BARCODE_BG_FALLBACK, LH_BARCODE_COLOR_FALLBACK])
    // 条模块都从 y=0 起、高等于画布高；cell = 画布宽 / 模块总数
    const cell = (result.modules * 2) / result.modules
    expectClose(fills[1]!, [result.margin * cell, 0, cell, 64])
    expect(handle.records).toContainEqual({ op: 'clearRect', args: [0, 0, result.modules * 2, 64] })
  })

  it('EAN13：12 位输入补校验位，可读数字为 13 位', () => {
    const wrapper = mount(LhBarcode, {
      props: { value: '690123456789', type: 'EAN13', showText: true },
    })
    const result = encodeBarcode('690123456789', { type: 'EAN13', margin: 10 })
    expect(wrapper.find('.lh-barcode__text').text()).toBe(result.text)
    expect(result.text).toHaveLength(13)
    expect(canvasWidth(wrapper)).toBe(`${result.modules * 2}px`)
  })

  it('EAN13 校验位不匹配 → 降级空态（零宽画布 + 无可读数字，不抛错）', () => {
    const wrapper = mount(LhBarcode, {
      props: { value: '6901234567890', type: 'EAN13', showText: true },
    })
    expect(canvasWidth(wrapper)).toBe('0px')
    expect(wrapper.find('.lh-barcode__text').exists()).toBe(false)
  })

  it('空 value 空态：零宽画布、可达名称回退通用名称', () => {
    const wrapper = mount(LhBarcode, { props: { value: '' } })
    expect(canvasWidth(wrapper)).toBe('0px')
    expect(wrapper.find('.lh-barcode').attributes('aria-label')).toBe('条形码')
    expect(buildBarcodeEncodeResult(buildBarcodeDrawParams(emptyDrawProps))).toBe(null)
  })

  it('margin 透传：模块总数 = 编码位 + 双侧静区（resolveBarcodeProps 口径）', () => {
    const wrapper = mount(LhBarcode, { props: { value: 'lh-ui', margin: 4 } })
    const result = encodeBarcode('lh-ui', { type: 'CODE128', margin: 4 })
    expect(canvasWidth(wrapper)).toBe(`${result.modules * 2}px`)
    expect(result.modules).toBe(result.bits.length)
  })

  it('height 透传到画布样式；showText=false 无可读数字节点', () => {
    const wrapper = mount(LhBarcode, { props: { value: 'lh-ui', height: 96 } })
    const canvas = wrapper.find('.lh-barcode__canvas').element as HTMLElement
    expect(canvas.style.height).toBe('96px')
    expect(wrapper.find('.lh-barcode__text').exists()).toBe(false)
  })

  it('color / bgColor 传参（canvas 消费具体色值）', async () => {
    const result = encodeBarcode('lh-ui', { type: 'CODE128', margin: 10 })
    const handle = mockCanvasHandle(result.modules * 2, 64)
    mount(LhBarcode, { props: { value: 'lh-ui', color: '#B87800', bgColor: '#F5F3EE' } })
    await nextTick()
    await nextTick()
    const styles = handle.records.filter((r) => r.op === 'fillStyle').map((r) => r.value)
    expect(styles).toEqual(['#F5F3EE', '#B87800'])
    // 归一：空白 / 未传走令牌字面量兜底
    expect(resolveBarcodeColor('  ')).toBe(LH_BARCODE_COLOR_FALLBACK)
    expect(resolveBarcodeColor('#2B4C7C')).toBe('#2B4C7C')
    expect(resolveBarcodeBgColor(undefined)).toBe(LH_BARCODE_BG_FALLBACK)
  })

  it('value 变化触发重绘（watch → scheduleRender）', async () => {
    const result = encodeBarcode('lh-ui', { type: 'CODE128', margin: 10 })
    const handle = mockCanvasHandle(result.modules * 2, 64)
    const wrapper = mount(LhBarcode, { props: { value: 'lh-ui' } })
    await nextTick()
    await nextTick()
    const before = handle.records.filter((r) => r.op === 'fillRect').length
    await wrapper.setProps({ value: 'lh-ui-2026' })
    await nextTick()
    await nextTick()
    const after = handle.records.filter((r) => r.op === 'fillRect').length
    expect(after).toBeGreaterThan(before)
    expect(handle.records.filter((r) => r.op === 'clearRect').length).toBeGreaterThanOrEqual(2)
  })

  it('customClass 与 sx 透传', () => {
    const wrapper = mount(LhBarcode, {
      props: { value: 'lh-ui', customClass: 'my-barcode', sx: { mt: 1 } },
    })
    const root = wrapper.find('.lh-barcode')
    expect(root.classes()).toContain('my-barcode')
    expect((root.element as HTMLElement).style.marginTop).toBe('8px')
  })
})

/** 读取组件 canvas 内联宽度 */
function canvasWidth(wrapper: ReturnType<typeof mount>): string {
  return (wrapper.find('.lh-barcode__canvas').element as HTMLElement).style.width
}

/** 空态绘制参数（buildBarcodeDrawParams 单测入参形态） */
const emptyDrawProps = {
  value: '',
  type: 'CODE128' as const,
  height: 64,
  margin: 10,
  color: '#1D2129',
  bgColor: '#FFFFFF',
  showText: false,
}
