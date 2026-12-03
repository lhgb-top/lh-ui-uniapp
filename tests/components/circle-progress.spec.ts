import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '../mount'
import LhCircleProgress from '../../src/components/lh-circle-progress/lh-circle-progress.vue'
import {
  buildCircleDrawParams,
  resolveCircleArcColors,
  resolveCircleTrackColor,
} from '../../src/components/lh-circle-progress/logic'
import { getLhCanvas2d } from '@/adapter/canvas'

vi.mock('@/adapter/canvas', () => ({
  getLhCanvas2d: vi.fn(),
}))

const mockedGetCanvas2d = vi.mocked(getLhCanvas2d)

/** 构造记录型 canvas 2d 上下文 mock（jsdom 无 canvas 实现，按 lh-chart 测试既有口径） */
function createMockCtx() {
  const gradientStops: Array<[number, string]> = []
  const records: Array<{ op: string; args?: number[]; value?: unknown }> = []
  const gradient = {
    addColorStop(offset: number, color: string) {
      gradientStops.push([offset, color])
    },
  }
  const ctx = {
    save() {
      records.push({ op: 'save' })
    },
    restore() {
      records.push({ op: 'restore' })
    },
    clearRect(...args: number[]) {
      records.push({ op: 'clearRect', args })
    },
    set lineWidth(v: number) {
      records.push({ op: 'lineWidth', value: v })
    },
    set strokeStyle(v: unknown) {
      records.push({ op: 'strokeStyle', value: v })
    },
    set lineCap(v: string) {
      records.push({ op: 'lineCap', value: v })
    },
    beginPath() {
      records.push({ op: 'beginPath' })
    },
    arc(...args: number[]) {
      records.push({ op: 'arc', args })
    },
    stroke() {
      records.push({ op: 'stroke' })
    },
    createLinearGradient(...args: number[]) {
      records.push({ op: 'createLinearGradient', args })
      return gradient
    },
  }
  return { ctx, records, gradientStops }
}

/** 装上 mock canvas 句柄（H5 口径：cssWidth/cssHeight 已是逻辑像素） */
function mockCanvasHandle(size: number) {
  const { ctx, records, gradientStops } = createMockCtx()
  mockedGetCanvas2d.mockResolvedValue({
    canvas: {},
    ctx,
    cssWidth: size,
    cssHeight: size,
    dpr: 1,
  })
  return { records, gradientStops }
}

/** 默认配置（size=120, strokeWidth=6）下的几何常量 */
const CENTER = 60
const RADIUS = 57

describe('LhCircleProgress', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('默认视图状态：根类名 + canvas 节点 + 默认文案 + 无障碍值域', () => {
    const wrapper = mount(LhCircleProgress)
    const root = wrapper.find('.lh-circle-progress')
    expect(root.exists()).toBe(true)
    expect(root.classes()).not.toContain('lh-circle-progress--no-text')
    // canvas 节点挂载、尺寸落到内联样式（直径 = size）
    const canvas = wrapper.find('.lh-circle-progress__canvas')
    expect(canvas.exists()).toBe(true)
    expect(canvas.attributes('type')).toBe('2d')
    expect((canvas.element as HTMLElement).style.width).toBe('120px')
    expect((canvas.element as HTMLElement).style.height).toBe('120px')
    // 默认文案取整百分号
    expect(wrapper.find('.lh-circle-progress__text').text()).toBe('0%')
    // 无障碍值域
    expect(root.attributes('role')).toBe('progressbar')
    expect(root.attributes('aria-valuenow')).toBe('0')
    expect(root.attributes('aria-valuemin')).toBe('0')
    expect(root.attributes('aria-valuemax')).toBe('100')
  })

  it('钳制：modelValue 超出 0-100 先钳制再消费（文案与 aria 同步）', async () => {
    const over = mount(LhCircleProgress, { props: { modelValue: 150 } })
    expect(over.find('.lh-circle-progress__text').text()).toBe('100%')
    expect(over.find('.lh-circle-progress').attributes('aria-valuenow')).toBe('100')
    const under = mount(LhCircleProgress, { props: { modelValue: -20 } })
    expect(under.find('.lh-circle-progress__text').text()).toBe('0%')
    expect(under.find('.lh-circle-progress').attributes('aria-valuenow')).toBe('0')
    // buildCircleDrawParams 同口径
    expect(buildCircleDrawParams({ modelValue: 250 }).percent).toBe(100)
    expect(buildCircleDrawParams({ modelValue: -1 }).percent).toBe(0)
  })

  it('canvas 绘制：轨道圆 + 进度弧（默认参数，jsdom ctx mock）', async () => {
    const handle = mockCanvasHandle(120)
    mount(LhCircleProgress, { props: { modelValue: 50 } })
    await nextTick()
    await nextTick()
    expect(mockedGetCanvas2d).toHaveBeenCalledTimes(1)
    const arcs = handle.records.filter((r) => r.op === 'arc').map((r) => r.args!)
    // 轨道圆：整圆（0 → 2π），半径 = (120-6)/2 = 57（share core 不传第六参）
    expect(arcs[0]).toEqual([CENTER, CENTER, RADIUS, 0, Math.PI * 2])
    // 进度弧（50% 顺时针）：从 -π/2（12 点钟）扫到 π/2（6 点钟）
    expect(arcs[1]).toEqual([CENTER, CENTER, RADIUS, -Math.PI / 2, Math.PI / 2, false])
    // 描边宽度与端点形状
    expect(handle.records).toContainEqual({ op: 'lineWidth', value: 6 })
    expect(handle.records).toContainEqual({ op: 'lineCap', value: 'round' })
    // 轨道色与弧色兜底（令牌字面量回退）
    expect(handle.records).toContainEqual({ op: 'strokeStyle', value: '#EDE8E0' })
    expect(handle.records).toContainEqual({ op: 'strokeStyle', value: '#2B4C7C' })
    // 清屏以画布逻辑尺寸为准
    expect(handle.records).toContainEqual({ op: 'clearRect', args: [0, 0, 120, 120] })
  })

  it('渐变色（数组 ≥2 项）：createLinearGradient + addColorStop 端点', async () => {
    const handle = mockCanvasHandle(120)
    mount(LhCircleProgress, { props: { modelValue: 80, color: ['#2B4C7C', '#C4A35A'] } })
    await nextTick()
    await nextTick()
    expect(handle.records).toContainEqual({ op: 'createLinearGradient', args: [0, 0, 120, 120] })
    expect(handle.gradientStops).toEqual([
      [0, '#2B4C7C'],
      [1, '#C4A35A'],
    ])
    // 单色 / 空色 → 非渐变
    expect(resolveCircleArcColors('#B87800')).toEqual(['#B87800'])
    expect(resolveCircleArcColors(['', '   '])).toEqual(['#2B4C7C'])
    // 数组仅 1 项有效色 → 单色
    expect(resolveCircleArcColors(['#B87800'])).toEqual(['#B87800'])
    // 数组 ≥2 项 → 原样保留
    expect(resolveCircleArcColors(['#5B8C5A', '#C4A35A', '#B23A3A'])).toEqual([
      '#5B8C5A',
      '#C4A35A',
      '#B23A3A',
    ])
  })

  it('trackColor 透传与轨道色归一', () => {
    expect(resolveCircleTrackColor('#F0EBE2')).toBe('#F0EBE2')
    expect(resolveCircleTrackColor('  ')).toBe('#EDE8E0')
    expect(buildCircleDrawParams({ trackColor: '#F0EBE2' }).trackColor).toBe('#F0EBE2')
    expect(buildCircleDrawParams({}).trackColor).toBe('#EDE8E0')
  })

  it('clockwise=false：弧按逆时针扫描（arc 第六参为 true）', async () => {
    const handle = mockCanvasHandle(120)
    mount(LhCircleProgress, { props: { modelValue: 50, clockwise: false } })
    await nextTick()
    await nextTick()
    const arcs = handle.records.filter((r) => r.op === 'arc').map((r) => r.args!)
    // 轨道圆仍是整圆；弧从 startRad - sweep 到 startRad 逆描
    expect(arcs[0]).toEqual([CENTER, CENTER, RADIUS, 0, Math.PI * 2])
    expect(arcs[1]).toEqual([CENTER, CENTER, RADIUS, -Math.PI * 1.5, -Math.PI / 2, true])
  })

  it('startAngle：起始角换算（12 点钟为 0 → canvas 3 点钟坐标减 90 度）', () => {
    expect(buildCircleDrawParams({ startAngle: 90 }).startAngle).toBe(90)
    const params = buildCircleDrawParams({ modelValue: 25, startAngle: 90 })
    expect(params.percent).toBe(25)
    expect(params.startAngle).toBe(90)
    // 默认 0
    expect(buildCircleDrawParams({}).startAngle).toBe(0)
  })

  it('showText=false：文案节点不渲染且根节点追加 --no-text', () => {
    const wrapper = mount(LhCircleProgress, { props: { modelValue: 30, showText: false } })
    expect(wrapper.find('.lh-circle-progress__text').exists()).toBe(false)
    expect(wrapper.find('.lh-circle-progress').classes()).toContain('lh-circle-progress--no-text')
  })

  it('format 自定义文案 + 默认 slot 覆盖', () => {
    const custom = mount(LhCircleProgress, {
      props: { modelValue: 42, format: (v: number) => `${v} 分` },
    })
    expect(custom.find('.lh-circle-progress__text').text()).toBe('42 分')
    const slotted = mount(LhCircleProgress, {
      props: { modelValue: 100 },
      slots: { default: '完成' },
    })
    expect(slotted.find('.lh-circle-progress__text').text()).toBe('完成')
  })

  it('无障碍：label 提供可达名称', () => {
    const wrapper = mount(LhCircleProgress, { props: { modelValue: 66, label: '上传进度' } })
    expect(wrapper.find('.lh-circle-progress').attributes('aria-label')).toBe('上传进度')
  })

  it('customClass 与 sx 透传（尺寸属性落画布样式）', () => {
    const wrapper = mount(LhCircleProgress, {
      props: { modelValue: 40, customClass: 'my-circle', sx: { mt: 1 }, size: 100 },
    })
    const root = wrapper.find('.lh-circle-progress')
    expect(root.classes()).toContain('my-circle')
    expect((root.element as HTMLElement).style.marginTop).toBe('8px')
    const canvas = wrapper.find('.lh-circle-progress__canvas')
    expect((canvas.element as HTMLElement).style.width).toBe('100px')
  })

  it('modelValue 变化触发重绘（watch → scheduleRender）', async () => {
    const handle = mockCanvasHandle(120)
    const wrapper = mount(LhCircleProgress, { props: { modelValue: 20 } })
    await nextTick()
    await nextTick()
    const arcsBefore = handle.records.filter((r) => r.op === 'arc').length
    await wrapper.setProps({ modelValue: 80 })
    await nextTick()
    await nextTick()
    const arcsAfter = handle.records.filter((r) => r.op === 'arc').length
    expect(arcsAfter).toBeGreaterThan(arcsBefore)
    // 80% 弧终点：startRad(-π/2) + 0.8 * 2π = 1.1π
    const arcs = handle.records.filter((r) => r.op === 'arc').map((r) => r.args!)
    expect(arcs[arcs.length - 1][3]).toBeCloseTo(-Math.PI / 2, 10)
    expect(arcs[arcs.length - 1][4]).toBeCloseTo(-Math.PI / 2 + (Math.PI * 2 * 80) / 100, 10)
    expect(arcs[arcs.length - 1][5]).toBe(false)
  })

  it('canvas 节点获取失败时不抛错（告警并跳过绘制）', async () => {
    mockedGetCanvas2d.mockResolvedValue(null)
    const wrapper = mount(LhCircleProgress, { props: { modelValue: 50 } })
    await nextTick()
    await nextTick()
    // 视图态仍完整（canvas 节点与文案照常渲染，仅绘制层缺失）
    expect(wrapper.find('.lh-circle-progress__canvas').exists()).toBe(true)
    expect(wrapper.find('.lh-circle-progress__text').text()).toBe('50%')
  })
})
