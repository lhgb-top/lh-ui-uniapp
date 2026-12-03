import { describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhTabbar from '../../src/components/lh-tabbar/lh-tabbar.vue'
import LhIcon from '../../src/components/lh-icon/lh-icon.vue'
import { LH_TABBAR_HEIGHT } from '../../src/components/lh-tabbar/logic'
import { tabbarPlaceholderHeight } from '@lh-ui/share/core/tabbar'
import type { LhTabbarItem } from '../../src/components/lh-tabbar/types'

const baseItems: LhTabbarItem[] = [
  { text: '首页', icon: 'home' },
  { text: '消息', icon: 'bell' },
  { text: '我的', icon: 'user' },
]

describe('LhTabbar', () => {
  it('渲染全部 items 与默认 fixed / 占位 / 安全区类名', () => {
    const wrapper = mount(LhTabbar, { props: { items: baseItems } })
    const root = wrapper.find('.lh-tabbar')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('lh-tabbar--fixed')
    expect(root.classes()).toContain('lh-tabbar--safe-area')
    expect(wrapper.findAll('.lh-tabbar__item')).toHaveLength(3)
    // 默认 fixed → 占位节点撑开（tabbarPlaceholderHeight 纯函数换算）
    expect(wrapper.find('.lh-tabbar__placeholder').exists()).toBe(true)
    expect(root.attributes('role')).toBe('tablist')
  })

  it('点击项抛 update:modelValue + select（index 与 item 同抛）', async () => {
    const wrapper = mount(LhTabbar, { props: { items: baseItems } })
    const items = wrapper.findAll('.lh-tabbar__item')
    await items[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1])
    expect(wrapper.emitted('select')?.[0]).toEqual([1, baseItems[1]])
  })

  it('点击已激活项不再抛事件（幂等）', async () => {
    const wrapper = mount(LhTabbar, { props: { modelValue: 0, items: baseItems } })
    await wrapper.findAll('.lh-tabbar__item')[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('modelValue 越界钳制到末项（clampTabbarIndex core 契约）', () => {
    const wrapper = mount(LhTabbar, { props: { modelValue: 9, items: baseItems } })
    const items = wrapper.findAll('.lh-tabbar__item')
    expect(items[2]!.classes()).toContain('lh-tabbar__item--active')
    expect(items[2]!.attributes('aria-selected')).toBe('true')
    // 无障碍标签：激活项追加「当前」（getTabbarItemAria core 契约）
    expect(items[2]!.attributes('aria-label')).toBe('当前我的，第 3 项')
    expect(items[0]!.attributes('aria-label')).toBe('首页，第 1 项')
  })

  it('角标格式化：数字 5 →「5」、>99 →「99+」、dot 与 badge=true 画圆点', () => {
    const wrapper = mount(LhTabbar, {
      props: {
        items: [
          { text: '消息', badge: 5 },
          { text: '待办', badge: 120 },
          { text: '提醒', dot: true },
          { text: '动效', badge: true },
        ],
      },
    })
    const badges = wrapper.findAll('.lh-tabbar__badge')
    expect(badges).toHaveLength(2)
    expect(badges[0]!.text()).toBe('5')
    expect(badges[1]!.text()).toBe('99+')
    // dot / badge=true 均渲染圆点节点
    expect(wrapper.findAll('.lh-tabbar__dot')).toHaveLength(2)
  })

  it('禁用项置灰且不触发 select / update:modelValue', async () => {
    const wrapper = mount(LhTabbar, {
      props: { items: [{ text: '可用' }, { text: '禁用', disabled: true }] },
    })
    const items = wrapper.findAll('.lh-tabbar__item')
    expect(items[1]!.classes()).toContain('lh-tabbar__item--disabled')
    expect(items[1]!.attributes('aria-disabled')).toBe('true')
    await items[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('激活态图标切换（activeIcon 优先于 icon）', () => {
    const wrapper = mount(LhTabbar, {
      props: {
        modelValue: 1,
        items: [
          { text: '首页', icon: 'home', activeIcon: 'star' },
          { text: '消息', icon: 'bell', activeIcon: 'setting' },
        ],
      },
    })
    const icons = wrapper.findAllComponents(LhIcon)
    // 激活项取 activeIcon，非激活项取 icon
    expect(icons[0]!.props('name')).toBe('home')
    expect(icons[1]!.props('name')).toBe('setting')
  })

  it('fixed=false 时无 fixed 修饰也无占位（tabbarPlaceholderHeight 纯函数口径）', () => {
    // 纯函数先行：非 fixed 永不占位
    expect(tabbarPlaceholderHeight(false, true, LH_TABBAR_HEIGHT)).toBe(0)
    expect(tabbarPlaceholderHeight(true, true, LH_TABBAR_HEIGHT)).toBe(LH_TABBAR_HEIGHT)
    const wrapper = mount(LhTabbar, {
      props: { items: baseItems, fixed: false, placeholder: true },
    })
    expect(wrapper.find('.lh-tabbar--fixed').exists()).toBe(false)
    expect(wrapper.find('.lh-tabbar__placeholder').exists()).toBe(false)
  })

  it('空 items 列表安全（normalizeTabbarItems 口径，不崩溃且激活钳制为 0）', () => {
    const wrapper = mount(LhTabbar, { props: { items: [] } })
    expect(wrapper.findAll('.lh-tabbar__item')).toHaveLength(0)
    expect(wrapper.find('.lh-tabbar').exists()).toBe(true)
  })

  it('customClass 与 sx 透传到根节点', () => {
    const wrapper = mount(LhTabbar, {
      props: { items: baseItems, customClass: 'my-tabbar', sx: { mt: 1 } },
    })
    const root = wrapper.find('.lh-tabbar')
    expect(root.classes()).toContain('my-tabbar')
    // sx 落在组件根（外层包裹节点），customClass 落在标签栏本体
    expect((wrapper.element as HTMLElement).style.marginTop).toBe('8px')
  })
})
