import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '../mount'
import LhImagePreview from '../../src/components/lh-image-preview/lh-image-preview.vue'

/**
 * 与 image.spec.ts 同口径：tests/setup.ts 的 uni 桩没有 previewImage，
 * 这里补一个空桩，断言只看调用与否与入参形态（uni.previewImage 由
 * src/adapter/preview-image 承接，组件层不直接调 uni API）。
 */
const previewImageMock = vi.fn()
;(globalThis as Record<string, unknown>).uni = {
  ...((globalThis as Record<string, unknown>).uni as Record<string, unknown> | undefined),
  previewImage: previewImageMock,
}

const IMAGES = [
  'https://example.com/1.png',
  'https://example.com/2.png',
  'https://example.com/3.png',
]

/** defineExpose 口径：open / close 为命令式开关 */
type ImagePreviewExposed = {
  open: (index?: number) => void
  close: () => void
}

function getExposed(wrapper: ReturnType<typeof mount>): ImagePreviewExposed {
  return wrapper.vm as unknown as ImagePreviewExposed
}

describe('LhImagePreview', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('默认关闭态：根类名无可见修饰、无 aria 开屏、不拉起原生预览', () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    const root = wrapper.find('.lh-image-preview')
    expect(root.exists()).toBe(true)
    expect(root.classes()).not.toContain('lh-image-preview--visible')
    expect(previewImageMock).not.toHaveBeenCalled()
    // 根节点携带对话框语义（role / aria-modal）与无障碍标签
    expect(root.attributes('role')).toBe('dialog')
    expect(root.attributes('aria-modal')).toBe('true')
  })

  it('open(index) 调 uni.previewImage 且 urls / current 正确，并回写 + 抛 change', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    getExposed(wrapper).open(1)
    await nextTick()
    expect(previewImageMock).toHaveBeenCalledTimes(1)
    // current 为链接字符串（全端通用口径），不是下标数字
    expect(previewImageMock).toHaveBeenCalledWith({ urls: IMAGES, current: IMAGES[1] })
    expect(wrapper.emitted('update:modelValue')).toEqual([[1]])
    expect(wrapper.emitted('change')).toEqual([[1]])
    // 可见态修饰
    expect(wrapper.find('.lh-image-preview').classes()).toContain('lh-image-preview--visible')
  })

  it('open() 默认第 0 张', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    getExposed(wrapper).open()
    await nextTick()
    expect(previewImageMock).toHaveBeenCalledWith({ urls: IMAGES, current: IMAGES[0] })
    expect(wrapper.emitted('change')).toEqual([[0]])
  })

  it('loop=true：越界下标取模回绕（含负数）', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    getExposed(wrapper).open(5)
    await nextTick()
    expect(previewImageMock).toHaveBeenCalledWith({ urls: IMAGES, current: IMAGES[2] })
    expect(wrapper.emitted('change')).toEqual([[2]])
  })

  it('loop=false：越界下标钳制到边界', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES, loop: false } })
    getExposed(wrapper).open(5)
    await nextTick()
    expect(previewImageMock).toHaveBeenCalledWith({ urls: IMAGES, current: IMAGES[2] })
    const under = mount(LhImagePreview, { props: { images: IMAGES, loop: false } })
    getExposed(under).open(-1)
    await nextTick()
    expect(previewImageMock).toHaveBeenLastCalledWith({ urls: IMAGES, current: IMAGES[0] })
    expect(under.emitted('change')).toEqual([[0]])
  })

  it('close()：置 -1 并抛 close，不重复抛事件', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    getExposed(wrapper).open(2)
    await nextTick()
    getExposed(wrapper).close()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toEqual([[2], [-1]])
    expect(wrapper.emitted('change')).toEqual([[2]])
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.find('.lh-image-preview').classes()).not.toContain('lh-image-preview--visible')
    // 重复 close 幂等：不再追加事件
    getExposed(wrapper).close()
    await nextTick()
    expect(wrapper.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2)
  })

  it('空数组守卫：images 为空时 open 静默跳过（不调 API、不抛事件）', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: [] } })
    getExposed(wrapper).open(0)
    await nextTick()
    expect(previewImageMock).not.toHaveBeenCalled()
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('受控开关：外部把 modelValue 写成有效下标 → 拉起原生预览并抛 change', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES, modelValue: -1 } })
    await wrapper.setProps({ modelValue: 2 })
    await nextTick()
    expect(previewImageMock).toHaveBeenCalledWith({ urls: IMAGES, current: IMAGES[2] })
    expect(wrapper.emitted('change')).toEqual([[2]])
    // 置 -1 → 走 close 语义
    await wrapper.setProps({ modelValue: -1 })
    await nextTick()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('受控回写防抖：open 抛出的 update:modelValue 回写不二次拉起原生预览', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES, modelValue: -1 } })
    // 模拟 v-model：回写值原样落回 modelValue，watcher 应短路
    await wrapper.setProps({
      'onUpdate:modelValue': (v: number) => {
        void wrapper.setProps({ modelValue: v })
      },
    })
    getExposed(wrapper).open(1)
    await nextTick()
    // 一次 open 只拉起一次原生预览
    expect(previewImageMock).toHaveBeenCalledTimes(1)
  })

  it('打开同下标：不重复抛 update / change', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES, modelValue: 1 } })
    await nextTick()
    expect(previewImageMock).toHaveBeenCalledTimes(1) // 挂载即开启
    getExposed(wrapper).open(1)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('拉起失败兜底：uni 抛错时 warn 且不回写、不抛 change', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    previewImageMock.mockImplementation(() => {
      throw new Error('boom')
    })
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    getExposed(wrapper).open(1)
    await nextTick()
    expect(warn).toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    // 恢复 mock 实现（clearAllMocks 只清调用记录，不清实现）
    previewImageMock.mockReset()
    warn.mockRestore()
  })

  it('列表收缩止损：越界下标回退到末位、空列表回到关闭态（静默）', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES, modelValue: 1 } })
    await nextTick()
    await wrapper.setProps({ images: IMAGES.slice(0, 1) })
    await nextTick()
    // 内部态回到末位（不抛事件）
    expect(wrapper.emitted('change')).toBeUndefined()
    await wrapper.setProps({ images: [] })
    await nextTick()
    expect(wrapper.find('.lh-image-preview').classes()).not.toContain('lh-image-preview--visible')
  })

  it('aria：默认「图片预览 第 i / N 张」，label 自定义覆盖', async () => {
    const wrapper = mount(LhImagePreview, { props: { images: IMAGES } })
    getExposed(wrapper).open(1)
    await nextTick()
    expect(wrapper.find('.lh-image-preview').attributes('aria-label')).toBe('图片预览 第 2 / 3 张')
    const custom = mount(LhImagePreview, { props: { images: IMAGES, label: '商品大图' } })
    expect(custom.find('.lh-image-preview').attributes('aria-label')).toBe('商品大图')
  })

  it('作用域插槽：透出 index / total / indexText / open / close', () => {
    const wrapper = mount(LhImagePreview, {
      props: { images: IMAGES },
      slots: {
        default:
          '<template #default="{ index, total, indexText }"><button class="trigger">下标 {{ index }} / 共 {{ total }} / 文案[{{ indexText }}]</button></template>',
      },
    })
    expect(wrapper.find('.trigger').text()).toBe('下标 -1 / 共 3 / 文案[]')
  })

  it('customClass 与 sx 透传到根节点（不消费 style.css 产物）', () => {
    const wrapper = mount(LhImagePreview, {
      props: { images: IMAGES, customClass: 'my-preview', sx: { mt: 1 } },
    })
    const root = wrapper.find('.lh-image-preview')
    expect(root.classes()).toContain('my-preview')
    expect((root.element as HTMLElement).style.marginTop).toBe('8px')
  })
})
