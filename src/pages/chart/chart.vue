<template>
  <demo-page title="Chart 统计图">
    <demo-block title="折线图">
      <lh-chart
        :data="lineData"
        type="line"
      />
    </demo-block>

    <demo-block title="柱状图（正负值）">
      <lh-chart
        :data="barData"
        type="bar"
        :height="280"
      />
    </demo-block>

    <demo-block title="面积图（平滑 + 多系列）">
      <lh-chart
        :data="areaData"
        type="area"
        smooth
        :height="280"
      />
    </demo-block>

    <demo-block title="饼图 / 环形图">
      <lh-chart
        :data="pieData"
        type="pie"
        :height="280"
      />
      <lh-chart
        :data="pieData"
        type="donut"
        :height="280"
      />
    </demo-block>

    <demo-block title="图例显隐与触摸提示">
      <lh-chart
        :data="lineData"
        type="line"
        :show-legend="true"
        :show-tooltip="true"
        :height="300"
      />
      <text class="demo-note">点图例隐藏系列；触摸画布查看 tooltip，抬手触发 select。</text>
    </demo-block>

    <demo-block title="空数据态">
      <lh-chart
        :data="emptyData"
        type="line"
      />
    </demo-block>

    <demo-block title="自定义高度与关闭动画">
      <lh-chart
        :data="lineData"
        type="line"
        :height="200"
        :animated="false"
      />
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const lineData = ref({
  labels: ['一月', '二月', '三月', '四月', '五月', '六月'],
  series: [
    { name: '水墨', data: [12, 28, 22, 40, 35, 52] },
    { name: '丹青', data: [8, 18, 30, 26, 44, 38] },
  ],
})

const barData = ref({
  labels: [' Q1', 'Q2', 'Q3', 'Q4'],
  series: [
    { name: '盈余', data: [30, 45, -18, 52] },
    { name: '支出', data: [20, -12, 25, 16] },
  ],
})

const areaData = ref({
  labels: ['一月', '二月', '三月', '四月', '五月', '六月'],
  series: [
    { name: '工笔', data: [15, 25, 20, 35, 30, 45] },
    { name: '写意', data: [10, 16, 24, 20, 32, 28] },
  ],
})

const pieData = ref({
  labels: ['水墨', '丹青', '工笔', '写意'],
  series: [{ name: '占比', data: [45, 25, 18, 12] }],
})

const emptyData = ref({
  labels: [],
  series: [],
})
</script>
