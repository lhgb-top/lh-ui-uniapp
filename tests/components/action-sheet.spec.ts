import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '../mount'
import LhActionSheet from '../../src/components/lh-action-sheet/lh-action-sheet.vue'
import type { LhActionSheetItem } from '../../src/components/lh-action-sheet/types'

const baseItems: LhActionSheetItem[] = [{ name: '选项一' }, { name: '选项二' }, { name: '选项三' }]

describe('LhActionSheet', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('modelValue=false 不渲染（受控显隐）', () => {
    const wrapper = mount(LhActionSheet, { props: { modelValue: false, items: baseItems } })
    expect(wrapper.find('.lh-action-sheet').exists()).toBe(false)
  })

  it('渲染面板：标题 / 全部动作项 / 取消按钮（语言包默认文案）', () => {
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, title: '选择操作', items: baseItems },
    })
    expect(wrapper.find('.lh-action-sheet').exists()).toBe(true)
    expect(wrapper.find('.lh-action-sheet__header').text()).toBe('选择操作')
    expect(wrapper.findAll('.lh-action-sheet__item')).toHaveLength(3)
    expect(wrapper.findAll('.lh-action-sheet__name')[0]!.text()).toBe('选项一')
    // 取消按钮默认渲染，文案取语言包 dialog.cancel
    expect(wrapper.find('.lh-action-sheet__cancel').text()).toBe('取消')
    // 可见态类名 + role/aria 语义
    expect(wrapper.find('.lh-action-sheet').classes()).toContain('lh-action-sheet--visible')
    expect(wrapper.find('.lh-action-sheet').attributes('role')).toBe('dialog')
    expect(wrapper.find('.lh-action-sheet').attributes('aria-label')).toBe('选择操作')
  })

  it('点击项抛 select（item 与全局 index）并关闭面板', async () => {
    vi.useFakeTimers()
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, items: baseItems },
    })
    const items = wrapper.findAll('.lh-action-sheet__item')
    await items[2]!.trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual([baseItems[2]!, 2])
    // 关闭走 setTimeout 对齐 SCSS transition 时长（MP 端 transitionend 不可靠）
    await vi.runAllTimersAsync()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    vi.useRealTimers()
  })

  it('禁用项不触发 select 也不关闭（isActionSheetItemEnabled core 契约）', async () => {
    vi.useFakeTimers()
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, items: [{ name: '可用' }, { name: '禁用', disabled: true }] },
    })
    const items = wrapper.findAll('.lh-action-sheet__item')
    expect(items[1]!.classes()).toContain('lh-action-sheet__item--disabled')
    await items[1]!.trigger('click')
    await vi.runAllTimersAsync()
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    vi.useRealTimers()
  })

  it('点遮罩关闭（closeOnClickMask 默认 true），遮罩层级比面板低一档', async () => {
    vi.useFakeTimers()
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, items: baseItems },
    })
    const overlay = wrapper.find('.lh-action-sheet__overlay')
    expect(overlay.exists()).toBe(true)
    const overlayZ = overlay.attributes('style') ?? ''
    const panelZ = wrapper.find('.lh-action-sheet').attributes('style') ?? ''
    expect(overlayZ).toContain('position: fixed')
    expect(overlayZ).toContain('background-color: rgba(26, 26, 26, 0.4)')
    // 遮罩 zIndex 比面板低一档
    const maskIndex = Number(/z-index: (\d+)/.exec(overlayZ)?.[1])
    const panelIndex = Number(/z-index: (\d+)/.exec(panelZ)?.[1])
    expect(maskIndex).toBe(panelIndex - 1)
    await overlay.trigger('click')
    await vi.runAllTimersAsync()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    vi.useRealTimers()
  })

  it('closeOnClickMask=false 时点遮罩不关闭（canCloseActionSheet core 契约）', async () => {
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, items: baseItems, closeOnClickMask: false },
    })
    await wrapper.find('.lh-action-sheet__overlay').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('cancelText 空串隐藏取消按钮（showActionSheetCancel core 契约）', () => {
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, items: baseItems, cancelText: '' },
    })
    expect(wrapper.find('.lh-action-sheet__cancel').exists()).toBe(false)
  })

  it('点击取消按钮抛 cancel 并关闭', async () => {
    vi.useFakeTimers()
    const wrapper = mount(LhActionSheet, {
      props: { modelValue: true, items: baseItems },
    })
    await wrapper.find('.lh-action-sheet__cancel').trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    await vi.runAllTimersAsync()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false])
    vi.useRealTimers()
  })

  it('分组渲染：相邻同 group 划分为组（groupActionSheetItems core 契约）', () => {
    const wrapper = mount(LhActionSheet, {
      props: {
        modelValue: true,
        items: [
          { name: '复制', group: 'edit' },
          { name: '剪切', group: 'edit' },
          { name: '分享', group: 'share' },
        ],
      },
    })
    const groups = wrapper.findAll('.lh-action-sheet__group')
    expect(groups).toHaveLength(2)
    // select 仍抛归一化列表的全局下标（组内顺序即全局顺序）
    expect(groups[1]!.findAll('.lh-action-sheet__item')).toHaveLength(1)
  })

  it('danger 色走类名、其他自定义色走内联样式（getActionSheetItemClassNames 契约）', () => {
    const wrapper = mount(LhActionSheet, {
      props: {
        modelValue: true,
        items: [
          { name: '删除', color: 'danger' },
          { name: '提醒', color: '#B87800' },
        ],
      },
    })
    const items = wrapper.findAll('.lh-action-sheet__item')
    expect(items[0]!.classes()).toContain('lh-action-sheet__item--danger')
    // jsdom 把十六进制色归一化为 rgb()
    const nameStyle = wrapper.findAll('.lh-action-sheet__name')[1]!.attributes('style')
    expect(nameStyle).toContain('color: rgb(184, 120, 0)')
  })

  it('多行说明（subname）渲染', () => {
    const wrapper = mount(LhActionSheet, {
      props: {
        modelValue: true,
        items: [{ name: '拍照', subname: '使用相机拍摄' }],
      },
    })
    expect(wrapper.find('.lh-action-sheet__subname').text()).toBe('使用相机拍摄')
  })

  it('modelValue 外部置 true 打开（watch 双向同步，同 dialog 口径）', async () => {
    const wrapper = mount(LhActionSheet, { props: { modelValue: false, items: baseItems } })
    expect(wrapper.find('.lh-action-sheet').exists()).toBe(false)
    await wrapper.setProps({ modelValue: true })
    expect(wrapper.find('.lh-action-sheet').exists()).toBe(true)
  })
})
