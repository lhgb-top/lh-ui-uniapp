import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '../mount'
import LhSignature from '../../src/components/lh-signature/lh-signature.vue'
import { getSignatureAria, resolveSignaturePenColor } from '../../src/components/lh-signature/logic'
import { getLhCanvas2d } from '@/adapter/canvas'

vi.mock('@/adapter/canvas', () => ({
  getLhCanvas2d: vi.fn(),
}))

const mockedGetCanvas2d = vi.mocked(getLhCanvas2d)

/** 笔色令牌字面量兜底（与 logic.ts 的 LH_SIGNATURE_PEN_FALLBACK 同源） */
const LH_PEN_FALLBACK = '#1D2129'

/** 记录型 canvas 2d 上下文 mock（jsdom 无 canvas 实现，按 lh-qrcode / lh-chart 测试既有口径） */
function createMockCtx() {
  const records: Array<{ op: string; args?: number[]; value?: unknown }> = []
  const ctx = {
    save() {
      records.push({ op: 'save' })
    },
    restore() {
      records.push({ op: 'restore' })
    },
    beginPath() {
      records.push({ op: 'beginPath' })
    },
    moveTo(...args: number[]) {
      records.push({ op: 'moveTo', args })
    },
    lineTo(...args: number[]) {
      records.push({ op: 'lineTo', args })
    },
    quadraticCurveTo(...args: number[]) {
      records.push({ op: 'quadraticCurveTo', args })
    },
    setLineDash(dash: number[]) {
      records.push({ op: 'setLineDash', args: dash })
    },
    stroke() {
      records.push({ op: 'stroke' })
    },
    clearRect(...args: number[]) {
      records.push({ op: 'clearRect', args })
    },
    fillRect(...args: number[]) {
      records.push({ op: 'fillRect', args })
    },
    set strokeStyle(v: unknown) {
      records.push({ op: 'strokeStyle', value: v })
    },
    set fillStyle(v: unknown) {
      records.push({ op: 'fillStyle', value: v })
    },
    set lineWidth(v: unknown) {
      records.push({ op: 'lineWidth', value: v })
    },
    set lineCap(v: unknown) {
      records.push({ op: 'lineCap', value: v })
    },
    set lineJoin(v: unknown) {
      records.push({ op: 'lineJoin', value: v })
    },
    set globalCompositeOperation(v: unknown) {
      records.push({ op: 'globalCompositeOperation', value: v })
    },
  }
  return { ctx, records }
}

/** 装上 mock canvas 句柄（H5 口径：cssWidth/cssHeight 已是逻辑像素） */
function mockCanvasHandle(
  width = 300,
  height = 200,
  canvas: Record<string, unknown> = {},
) {
  const { ctx, records } = createMockCtx()
  mockedGetCanvas2d.mockResolvedValue({
    canvas,
    ctx,
    cssWidth: width,
    cssHeight: height,
    dpr: 1,
  })
  return { records, canvas }
}

/** 刷挂载期异步（getLhCanvas2d mocked resolve 后 handle 就绪 + 首帧重绘） */
async function flushMount(): Promise<void> {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

/** 模拟一笔（touchstart → N 个 touchmove → touchend） */
async function drawStroke(
  wrapper: ReturnType<typeof mount>,
  points: Array<[number, number]>,
): Promise<void> {
  const canvas = wrapper.find('.lh-signature__canvas')
  await canvas.trigger('touchstart', {
    touches: [{ clientX: points[0]![0], clientY: points[0]![1] }],
  })
  for (let i = 1; i < points.length; i += 1) {
    await canvas.trigger('touchmove', {
      touches: [{ clientX: points[i]![0], clientY: points[i]![1] }],
    })
  }
  await canvas.trigger('touchend', {})
}

describe('LhSignature', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('默认视图状态：根类名 + canvas 节点 + 空态占位 + 无障碍标签', () => {
    const wrapper = mount(LhSignature)
    const root = wrapper.find('.lh-signature')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('lh-signature')
    // canvas 节点挂载、高度落到内联样式（默认 200px）
    const canvas = wrapper.find('.lh-signature__canvas')
    expect(canvas.exists()).toBe(true)
    expect(canvas.attributes('type')).toBe('2d')
    expect((canvas.element as HTMLElement).style.height).toBe('200px')
    // 空态占位可见（无笔迹时）
    expect(wrapper.find('.lh-signature__placeholder').exists()).toBe(true)
    // 无障碍：role=region + 签名画布标签
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('aria-label')).toBe('签名画布')
  })

  it('触控绘制：增量段平滑绘制 + 笔色 / 线宽落 ctx（令牌字面量兜底）', async () => {
    const handle = mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature)
    await drawStroke(wrapper, [
      [0, 0],
      [10, 0],
      [20, 4],
    ])
    // 平滑增量：moveTo 起笔 + quadraticCurveTo 中点插值（首段中点 (5,0)）
    const curves = handle.records.filter((r) => r.op === 'quadraticCurveTo').map((r) => r.args!)
    expect(curves.length).toBeGreaterThan(0)
    expect(curves[0]).toEqual([0, 0, 5, 0])
    expect(handle.records).toContainEqual({ op: 'moveTo', args: [0, 0] })
    // 兜底笔色与默认线宽
    expect(
      handle.records.filter((r) => r.op === 'strokeStyle').map((r) => r.value),
    ).toContain(LH_PEN_FALLBACK)
    expect(handle.records.filter((r) => r.op === 'lineWidth').map((r) => r.value)).toContain(3)
  })

  it('事件：start / signing(point) / end 逐段派发', async () => {
    mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature)
    await drawStroke(wrapper, [
      [10, 20],
      [30, 40],
    ])
    const start = wrapper.emitted('start')
    const signing = wrapper.emitted('signing')
    const end = wrapper.emitted('end')
    expect(start).toHaveLength(1)
    // layout 偏移 0（jsdom getBoundingClientRect 为零），坐标直透
    expect(start![0]).toEqual([{ x: 10, y: 20 }])
    expect(signing).toHaveLength(1)
    expect(signing![0]).toEqual([{ x: 30, y: 40 }])
    expect(end).toHaveLength(1)
  })

  it('toDataURL：透传 canvas 节点的 toDataURL（type / quality 直透）', async () => {
    const toDataURL = vi.fn(
      (type?: string, _quality?: number) => `data:${type ?? 'image/png'}`,
    )
    mockCanvasHandle(300, 200, { toDataURL })
    const wrapper = mount(LhSignature)
    // 挂载后 canvas 句柄异步就绪，刷一帧微任务再调用
    await flushMount()
    expect(wrapper.vm.toDataURL()).toBe('data:image/png')
    expect(wrapper.vm.toDataURL('image/jpeg', 0.8)).toBe('data:image/jpeg')
    expect(toDataURL).toHaveBeenLastCalledWith('image/jpeg', 0.8)
  })

  it('clear：清空画布 + 空态占位恢复', async () => {
    const handle = mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature)
    await drawStroke(wrapper, [
      [0, 0],
      [20, 20],
    ])
    expect(wrapper.vm.isEmpty()).toBe(false)
    wrapper.vm.clear()
    expect(wrapper.vm.isEmpty()).toBe(true)
    await nextTick()
    expect(wrapper.find('.lh-signature__placeholder').exists()).toBe(true)
    // 重绘链触发清屏
    expect(handle.records.filter((r) => r.op === 'clearRect').length).toBeGreaterThan(0)
  })

  it('undo：逐笔撤销，空画布回到空态', async () => {
    const handle = mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature)
    await drawStroke(wrapper, [
      [0, 0],
      [10, 10],
    ])
    await drawStroke(wrapper, [
      [50, 50],
      [60, 60],
    ])
    expect(wrapper.vm.isEmpty()).toBe(false)
    wrapper.vm.undo()
    expect(wrapper.vm.isEmpty()).toBe(false)
    wrapper.vm.undo()
    expect(wrapper.vm.isEmpty()).toBe(true)
    // 撤销走快照 + 整体重绘（redrawSnapshot 清屏）
    expect(handle.records.filter((r) => r.op === 'clearRect').length).toBeGreaterThan(0)
  })

  it('disabled：不绘制也不派发事件', async () => {
    const handle = mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature, { props: { disabled: true } })
    await drawStroke(wrapper, [
      [0, 0],
      [10, 10],
    ])
    expect(wrapper.emitted('start')).toBeUndefined()
    expect(handle.records.filter((r) => r.op === 'stroke')).toHaveLength(0)
    expect(wrapper.vm.isEmpty()).toBe(true)
    // 禁用修饰类与 aria-disabled
    expect(wrapper.find('.lh-signature').classes()).toContain('lh-signature--disabled')
    expect(wrapper.find('.lh-signature').attributes('aria-disabled')).toBe('true')
  })

  it('guideline：绘制基准虚线（画布偏下 2/3 处）', async () => {
    const handle = mockCanvasHandle(300, 200)
    mount(LhSignature, { props: { guideline: true } })
    await flushMount()
    expect(handle.records).toContainEqual({ op: 'setLineDash', args: [6, 6] })
    // y = 200 * 0.66 = 132
    expect(handle.records).toContainEqual({ op: 'moveTo', args: [0, 132] })
    expect(handle.records).toContainEqual({ op: 'lineTo', args: [300, 132] })
  })

  it('backgroundColor：重绘先铺背景色', async () => {
    const handle = mockCanvasHandle(300, 200)
    mount(LhSignature, { props: { backgroundColor: '#F5F3EE' } })
    await flushMount()
    const fills = handle.records.filter((r) => r.op === 'fillRect').map((r) => r.args!)
    expect(fills[0]).toEqual([0, 0, 300, 200])
    expect(handle.records.filter((r) => r.op === 'fillStyle').map((r) => r.value)).toContain(
      '#F5F3EE',
    )
  })

  it('自定义笔色与线宽透传到 ctx', async () => {
    const handle = mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature, { props: { penColor: '#B87800', lineWidth: 6 } })
    await drawStroke(wrapper, [
      [0, 0],
      [10, 10],
    ])
    expect(handle.records.filter((r) => r.op === 'strokeStyle').map((r) => r.value)).toContain(
      '#B87800',
    )
    expect(handle.records.filter((r) => r.op === 'lineWidth').map((r) => r.value)).toContain(6)
    // 归一函数：空白 / 未传走令牌字面量兜底
    expect(resolveSignaturePenColor('  ')).toBe(LH_PEN_FALLBACK)
    expect(resolveSignaturePenColor('#2B4C7C')).toBe('#2B4C7C')
    expect(getSignatureAria(true)).toBe('签名画布（已禁用）')
  })

  it('橡皮擦：destination-out 合成擦除路径', async () => {
    const handle = mockCanvasHandle(300, 200)
    const wrapper = mount(LhSignature, { props: { eraser: true } })
    expect(wrapper.find('.lh-signature').classes()).toContain('lh-signature--eraser')
    await drawStroke(wrapper, [
      [0, 0],
      [10, 10],
    ])
    expect(
      handle.records
        .filter((r) => r.op === 'globalCompositeOperation')
        .map((r) => r.value),
    ).toContain('destination-out')
  })

  it('customClass 与 sx 透传', () => {
    const wrapper = mount(LhSignature, {
      props: { customClass: 'my-signature', sx: { mt: 1 }, height: 120 },
    })
    const root = wrapper.find('.lh-signature')
    expect(root.classes()).toContain('my-signature')
    expect((root.element as HTMLElement).style.marginTop).toBe('8px')
    expect((wrapper.find('.lh-signature__canvas').element as HTMLElement).style.height).toBe('120px')
  })

  it('canvas 节点获取失败时告警，不抛错（视图态完整，事件仍可用）', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockedGetCanvas2d.mockResolvedValue(null)
    const wrapper = mount(LhSignature)
    await drawStroke(wrapper, [
      [0, 0],
      [10, 10],
    ])
    expect(wrapper.find('.lh-signature__canvas').exists()).toBe(true)
    expect(wrapper.emitted('start')).toHaveLength(1)
    expect(warn).toHaveBeenCalled()
    expect(String(warn.mock.calls[0]?.[0] ?? '')).toContain('lh-signature')
    warn.mockRestore()
  })
})
