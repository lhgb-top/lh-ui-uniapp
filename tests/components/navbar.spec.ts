import { describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhNavbar from '../../src/components/lh-navbar/lh-navbar.vue'

describe('LhNavbar', () => {
  it('渲染根类名与无障碍语义（默认 bordered、navigation role）', () => {
    const wrapper = mount(LhNavbar, { props: { title: 'lh-ui' } })
    const root = wrapper.find('.lh-navbar')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('lh-navbar')
    // 默认带底部分隔线（无 --borderless 修饰）
    expect(root.classes()).not.toContain('lh-navbar--borderless')
    expect(root.attributes('role')).toBe('navigation')
    expect(root.attributes('aria-label')).toBe('lh-navbar')
    // 标题落中段
    expect(wrapper.find('.lh-navbar__title').text()).toBe('lh-ui')
  })

  it('仅标题时左右区不渲染（hasNavbarLeft / hasNavbarRight 均为 false）', () => {
    const wrapper = mount(LhNavbar, { props: { title: 'lh-ui' } })
    expect(wrapper.find('.lh-navbar__left').exists()).toBe(false)
    expect(wrapper.find('.lh-navbar__right').exists()).toBe(false)
  })

  it('左右文字按钮渲染，点击分别抛 left-click / right-click', async () => {
    const wrapper = mount(LhNavbar, {
      props: { title: '标题', leftText: '返回', rightText: '编辑' },
    })
    const leftBtn = wrapper.find('.lh-navbar__left .lh-navbar__btn')
    const rightBtn = wrapper.find('.lh-navbar__right .lh-navbar__btn')
    expect(leftBtn.text()).toBe('返回')
    expect(rightBtn.text()).toBe('编辑')
    expect(wrapper.find('.lh-navbar__icon').exists()).toBe(false)
    await leftBtn.trigger('click')
    await rightBtn.trigger('click')
    expect(wrapper.emitted('left-click')).toHaveLength(1)
    expect(wrapper.emitted('right-click')).toHaveLength(1)
  })

  it('图标按钮渲染，纯图标无障碍名称取语言包「返回」', () => {
    const wrapper = mount(LhNavbar, {
      props: { title: '详情', leftIcon: 'arrow-left', rightIcon: 'more' },
    })
    const leftBtn = wrapper.find('.lh-navbar__left .lh-navbar__btn')
    expect(wrapper.find('.lh-navbar__icon').exists()).toBe(true)
    expect(leftBtn.attributes('aria-label')).toBe('返回')
    // 右侧纯图标取通用操作标识（语言包 ariaLabels.actionSheet）
    const rightBtn = wrapper.find('.lh-navbar__right .lh-navbar__btn')
    expect(rightBtn.attributes('aria-label')).toBe('动作面板')
    // 文案优先于语言包名称
    expect(leftBtn.text()).toBe('')
  })

  it('bordered=false 加 --borderless 修饰类', () => {
    const wrapper = mount(LhNavbar, {
      props: { title: '无边框', leftText: '返回', bordered: false },
    })
    expect(wrapper.find('.lh-navbar').classes()).toContain('lh-navbar--borderless')
  })

  it('fixed 渲染 --fixed 修饰并撑开占位节点（placeholder 默认随 fixed）', () => {
    const wrapper = mount(LhNavbar, {
      props: { title: '固定', leftText: '返回', fixed: true },
    })
    expect(wrapper.find('.lh-navbar').classes()).toContain('lh-navbar--fixed')
    expect(wrapper.find('.lh-navbar__placeholder').exists()).toBe(true)
  })

  it('非 fixed 无占位节点；fixed + placeholder=false 显式关闭占位', () => {
    const plain = mount(LhNavbar, { props: { title: '普通', leftText: '返回' } })
    expect(plain.find('.lh-navbar--fixed').exists()).toBe(false)
    expect(plain.find('.lh-navbar__placeholder').exists()).toBe(false)
    const noPlaceholder = mount(LhNavbar, {
      props: { title: '固定', leftText: '返回', fixed: true, placeholder: false },
    })
    expect(noPlaceholder.find('.lh-navbar--fixed').exists()).toBe(true)
    expect(noPlaceholder.find('.lh-navbar__placeholder').exists()).toBe(false)
  })

  it('具名插槽（left / title / right）渲染并取代 props 默认内容', () => {
    const wrapper = mount(LhNavbar, {
      props: { title: 'props 标题', leftText: 'props 左', rightText: 'props 右' },
      slots: {
        left: () => '左插槽',
        title: () => '标题插槽',
        right: () => '右插槽',
      },
    })
    expect(wrapper.find('.lh-navbar__left').text()).toBe('左插槽')
    expect(wrapper.find('.lh-navbar__title').text()).toBe('标题插槽')
    expect(wrapper.find('.lh-navbar__right').text()).toBe('右插槽')
    // 插槽存在时 props 按钮不再渲染
    expect(wrapper.find('.lh-navbar__btn').exists()).toBe(false)
  })

  it('插槽存在即渲染区域（无 props 文案/图标时左侧仍渲染）', () => {
    const wrapper = mount(LhNavbar, {
      props: { title: '插槽区' },
      slots: { left: () => '只有插槽' },
    })
    expect(wrapper.find('.lh-navbar__left').exists()).toBe(true)
    expect(wrapper.find('.lh-navbar__right').exists()).toBe(false)
  })

  it('customClass 与 sx 透传到根节点', () => {
    const wrapper = mount(LhNavbar, {
      props: { title: 'lh-ui', customClass: 'my-navbar', sx: { mt: 2 } },
    })
    const root = wrapper.find('.lh-navbar')
    expect(root.classes()).toContain('my-navbar')
    // sx 落在组件根（外层包裹节点），customClass 落在导航栏本体
    expect((wrapper.element as HTMLElement).style.marginTop).toBe('16px')
  })
})
