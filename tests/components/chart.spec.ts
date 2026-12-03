import { describe, expect, it } from 'vitest'
import { mount } from '../mount'
import LhChart from '../../src/components/lh-chart/lh-chart.vue'

const LINE_DATA = {
  labels: ['一月', '二月', '三月'],
  series: [
    { name: '水墨', data: [12, 28, 22] },
    { name: '丹青', data: [8, 18, 30] },
  ],
}

const PIE_DATA = {
  labels: ['水墨', '丹青', '工笔'],
  series: [{ name: '占比', data: [45, 25, 30] }],
}

describe('LhChart', () => {
  it('渲染根类名与画布容器（line）', () => {
    const wrapper = mount(LhChart, { props: { data: LINE_DATA, type: 'line' } })
    expect(wrapper.classes()).toContain('lh-chart')
    expect(wrapper.classes()).toContain('lh-chart--line')
    expect(wrapper.classes()).toContain('lh-chart--animated')
    expect(wrapper.find('.lh-chart__canvas').exists()).toBe(true)
    // 主题探针九枚（与 LH_CHART_PROBE_TOKENS 顺序一一对应）
    expect(wrapper.findAll('.lh-chart__probe')).toHaveLength(9)
  })

  it('图例 = 系列语义（bar/line），legend 项带 token 色与显隐状态', () => {
    const wrapper = mount(LhChart, { props: { data: LINE_DATA, type: 'line' } })
    const items = wrapper.findAll('.lh-chart__legend-item')
    expect(items).toHaveLength(2)
    expect(items[0].text()).toBe('水墨')
    expect(items[0].find('.lh-chart__legend-dot').attributes('style')).toContain(
      '--lh-chart-series-1',
    )
    expect(items[0].classes()).not.toContain('lh-chart__legend-item--hidden')
  })

  it('pie 图例 = 扇区语义（labels）', () => {
    const wrapper = mount(LhChart, { props: { data: PIE_DATA, type: 'pie' } })
    const items = wrapper.findAll('.lh-chart__legend-item')
    expect(items).toHaveLength(3)
    expect(items[0].text()).toBe('水墨')
    expect(items[1].text()).toBe('丹青')
  })

  it('空数据渲染空态（文案走端内语言包兜底）', () => {
    const wrapper = mount(LhChart, { props: { data: { labels: [], series: [] }, type: 'line' } })
    expect(wrapper.classes()).toContain('lh-chart--empty')
    expect(wrapper.find('.lh-chart__empty').exists()).toBe(true)
    expect(wrapper.find('.lh-chart__empty').text()).toBe('暂无数据')
    expect(wrapper.find('.lh-chart__canvas').exists()).toBe(false)
  })

  it('emptyText 覆盖端内默认文案', () => {
    const wrapper = mount(LhChart, {
      props: { data: { labels: [], series: [] }, type: 'line', emptyText: '没有数据' },
    })
    expect(wrapper.find('.lh-chart__empty').text()).toBe('没有数据')
  })

  it('画布高度 prop 落到容器内联样式', () => {
    const wrapper = mount(LhChart, { props: { data: LINE_DATA, type: 'line', height: 240 } })
    expect(wrapper.find('.lh-chart__canvas').attributes('style')).toContain('240px')
  })

  it('donut 类型类名正确（share core 收敛内半径）', () => {
    const wrapper = mount(LhChart, { props: { data: PIE_DATA, type: 'donut' } })
    expect(wrapper.classes()).toContain('lh-chart--donut')
  })

  it('非法 type 回退 line（运行时 props 不因 default 收窄）', () => {
    const wrapper = mount(LhChart, { props: { data: LINE_DATA, type: 'radar' as never } })
    expect(wrapper.classes()).toContain('lh-chart--line')
  })

  it('图例点击隐藏系列（legend-item--hidden 落类名；jsdom 无 canvas ctx，仅断言视图态）', async () => {
    const wrapper = mount(LhChart, { props: { data: LINE_DATA, type: 'line' } })
    const first = wrapper.findAll('.lh-chart__legend-item')[0]
    await first.trigger('click')
    expect(first.classes()).toContain('lh-chart__legend-item--hidden')
    await first.trigger('click')
    expect(first.classes()).not.toContain('lh-chart__legend-item--hidden')
  })
})
