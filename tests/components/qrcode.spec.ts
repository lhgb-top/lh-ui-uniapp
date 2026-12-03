import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '../mount'
import LhQrcode from '../../src/components/lh-qrcode/lh-qrcode.vue'
import {
  buildQrcodeDrawParams,
  getQrcodeAria,
  normalizeQrcodeMargin,
  resolveQrcodeBgColor,
  resolveQrcodeColor,
} from '../../src/components/lh-qrcode/logic'
import { getLhCanvas2d } from '@/adapter/canvas'
import { countQrcodeDarkModules, encodeQrcode } from '@lh-ui/share/core/qrcode'
import type { LhQrcodeEccLevel } from '@lh-ui/share/core/qrcode'

vi.mock('@/adapter/canvas', () => ({
  getLhCanvas2d: vi.fn(),
}))

const mockedGetCanvas2d = vi.mocked(getLhCanvas2d)

/** 构造记录型 canvas 2d 上下文 mock（jsdom 无 canvas 实现，按 lh-chart / circle-progress 测试既有口径） */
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
function mockCanvasHandle(size: number) {
  const { ctx, records } = createMockCtx()
  mockedGetCanvas2d.mockResolvedValue({
    canvas: {},
    ctx,
    cssWidth: size,
    cssHeight: size,
    dpr: 1,
  })
  return { records }
}

/** 浮点数组逐项断言（cell 换算为非整除浮点） */
function expectClose(actual: number[], expected: number[]) {
  expect(actual).toHaveLength(expected.length)
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 10))
}

describe('LhQrcode', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('默认视图状态：根类名 + canvas 节点 + 无障碍属性', () => {
    const wrapper = mount(LhQrcode, { props: { value: 'lh-ui' } })
    const root = wrapper.find('.lh-qrcode')
    expect(root.exists()).toBe(true)
    // canvas 节点挂载、尺寸落到内联样式（默认 120px）
    const canvas = wrapper.find('.lh-qrcode__canvas')
    expect(canvas.exists()).toBe(true)
    expect(canvas.attributes('type')).toBe('2d')
    expect((canvas.element as HTMLElement).style.width).toBe('120px')
    expect((canvas.element as HTMLElement).style.height).toBe('120px')
    // 无障碍：role=img，可达名称默认取编码文本
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('lh-ui')
  })

  it('canvas 绘制：默认参数（背景全幅 + 深色模块逐格，fillRect 计数 = 深色模块数 + 1）', async () => {
    const handle = mockCanvasHandle(120)
    mount(LhQrcode, { props: { value: 'lh-ui' } })
    await nextTick()
    await nextTick()
    expect(mockedGetCanvas2d).toHaveBeenCalledTimes(1)
    const fills = handle.records.filter((r) => r.op === 'fillRect').map((r) => r.args!)
    // 期望矩阵由同一 share core 编码器产出（version 自动 = 1，margin 默认 4）
    const matrix = encodeQrcode('lh-ui', { level: 'M', version: 0, margin: 4 })
    const dark = countQrcodeDarkModules(matrix)
    expect(fills).toHaveLength(dark + 1)
    // 首个 fillRect 为背景全幅填充（total * cell = 画布逻辑尺寸）
    expectClose(fills[0]!, [0, 0, 120, 120])
    // 填充色顺序：背景色 → 前景色（令牌字面量兜底）
    const styles = handle.records.filter((r) => r.op === 'fillStyle').map((r) => r.value)
    expect(styles).toEqual(['#FFFFFF', '#1D2129'])
    // cell 换算：total = 21 + 2*4 = 29 → cell = 120/29；首个深色模块 (0,0) 落在静默区内角
    const cell = 120 / (matrix.size + matrix.margin * 2)
    expectClose(fills[1]!, [matrix.margin * cell, matrix.margin * cell, cell, cell])
    // 清屏以画布逻辑尺寸为准
    expect(handle.records).toContainEqual({ op: 'clearRect', args: [0, 0, 120, 120] })
  })

  it('value 变化触发重绘（watch → scheduleRender）', async () => {
    const handle = mockCanvasHandle(120)
    const wrapper = mount(LhQrcode, { props: { value: 'lh-ui' } })
    await nextTick()
    await nextTick()
    const before = handle.records.filter((r) => r.op === 'fillRect').length
    await wrapper.setProps({ value: 'https://www.lhgb.top' })
    await nextTick()
    await nextTick()
    const after = handle.records.filter((r) => r.op === 'fillRect').length
    expect(after).toBeGreaterThan(before)
    // 新值重绘后画布仍被清屏一次（重绘链 clearRect → 背景 → 模块）
    expect(handle.records.filter((r) => r.op === 'clearRect').length).toBeGreaterThanOrEqual(2)
  })

  it('level / version / margin 透传与归一（buildQrcodeDrawParams）', () => {
    expect(buildQrcodeDrawParams({ level: 'H' }).level).toBe('H')
    expect(buildQrcodeDrawParams({ level: 'x' as unknown as LhQrcodeEccLevel }).level).toBe('M')
    expect(buildQrcodeDrawParams({ version: 5 }).version).toBe(5)
    expect(buildQrcodeDrawParams({ version: 50 }).version).toBe(0)
    expect(buildQrcodeDrawParams({ margin: 0 }).margin).toBe(0)
    expect(buildQrcodeDrawParams({ margin: -2 }).margin).toBe(4)
    expect(normalizeQrcodeMargin(undefined)).toBe(4)
    expect(buildQrcodeDrawParams({}).size).toBe(120)
    expect(buildQrcodeDrawParams({ size: -1 }).size).toBe(120)
    expect(buildQrcodeDrawParams({ value: undefined }).value).toBe('')
  })

  it('version / margin 透传到绘制（cell 换算随矩阵与静默区变化）', async () => {
    const handle = mockCanvasHandle(200)
    mount(LhQrcode, { props: { value: 'lh-ui', version: 2, margin: 1, size: 200 } })
    await nextTick()
    await nextTick()
    const fills = handle.records.filter((r) => r.op === 'fillRect').map((r) => r.args!)
    // version 2 → 25 模块 + margin 1*2 → total 27，cell = 200/27，背景仍铺满画布
    expectClose(fills[0]!, [0, 0, 200, 200])
    const matrix = encodeQrcode('lh-ui', { level: 'M', version: 2, margin: 1 })
    expect(fills).toHaveLength(countQrcodeDarkModules(matrix) + 1)
  })

  it('超容量文本 try/catch 降级空态（清空画布 + 告警，不抛错）', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const handle = mockCanvasHandle(160)
    // v40-H 最大容量 1273 字节，3000 字节故意超容量
    mount(LhQrcode, { props: { value: 'lh-ui'.repeat(600), level: 'H' } })
    await nextTick()
    await nextTick()
    expect(handle.records.filter((r) => r.op === 'fillRect')).toHaveLength(0)
    expect(handle.records).toContainEqual({ op: 'clearRect', args: [0, 0, 160, 160] })
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]?.[0] ?? '')).toContain('lh-qrcode')
    warn.mockRestore()
  })

  it('空 value 空态：不编码不绘制，可达名称回退通用名称', async () => {
    const handle = mockCanvasHandle(120)
    const wrapper = mount(LhQrcode, { props: { value: '' } })
    await nextTick()
    await nextTick()
    expect(handle.records.filter((r) => r.op === 'fillRect')).toHaveLength(0)
    expect(handle.records).toContainEqual({ op: 'clearRect', args: [0, 0, 120, 120] })
    expect(wrapper.find('.lh-qrcode').attributes('aria-label')).toBe('二维码')
    // getQrcodeAria 同口径
    expect(getQrcodeAria('  ')['aria-label']).toBe('二维码')
    expect(getQrcodeAria('https://x')).toEqual({ role: 'img', 'aria-label': 'https://x' })
  })

  it('color / bgColor 传参（canvas 消费具体色值）', async () => {
    const handle = mockCanvasHandle(120)
    mount(LhQrcode, { props: { value: 'lh-ui', color: '#B87800', bgColor: '#F5F3EE' } })
    await nextTick()
    await nextTick()
    const styles = handle.records.filter((r) => r.op === 'fillStyle').map((r) => r.value)
    expect(styles).toEqual(['#F5F3EE', '#B87800'])
    // 归一：空白 / 未传走令牌字面量兜底
    expect(resolveQrcodeColor('  ')).toBe('#1D2129')
    expect(resolveQrcodeColor('#2B4C7C')).toBe('#2B4C7C')
    expect(resolveQrcodeBgColor(undefined)).toBe('#FFFFFF')
    expect(buildQrcodeDrawParams({ color: '#5B8C5A' }).color).toBe('#5B8C5A')
    expect(buildQrcodeDrawParams({}).bgColor).toBe('#FFFFFF')
  })

  it('customClass 与 sx 透传（尺寸属性落画布样式）', () => {
    const wrapper = mount(LhQrcode, {
      props: { value: 'lh-ui', customClass: 'my-qrcode', sx: { mt: 1 }, size: 100 },
    })
    const root = wrapper.find('.lh-qrcode')
    expect(root.classes()).toContain('my-qrcode')
    expect((root.element as HTMLElement).style.marginTop).toBe('8px')
    const canvas = wrapper.find('.lh-qrcode__canvas')
    expect((canvas.element as HTMLElement).style.width).toBe('100px')
  })

  it('canvas 节点获取失败时不抛错（告警并跳过绘制）', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockedGetCanvas2d.mockResolvedValue(null)
    const wrapper = mount(LhQrcode, { props: { value: 'lh-ui' } })
    await nextTick()
    await nextTick()
    // 视图态仍完整（canvas 节点照常渲染，仅绘制层缺失）
    expect(wrapper.find('.lh-qrcode__canvas').exists()).toBe(true)
    expect(wrapper.find('.lh-qrcode').attributes('aria-label')).toBe('lh-ui')
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})
