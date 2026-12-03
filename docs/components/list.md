# List 滚动列表

滚动列表触底加载：状态机（idle → loading → finished / error，error 优先展示）
与类名 / aria 全部消费 `@lh-ui/share/core/list`；触底由组件自渲染的
`scroll-view`（scroll-y + lower-threshold）承接，loading 指示复用 spinner。

> **平台差异（登记）**：本端滚动载体是组件自渲染的 scroll-view（web 三端监听
> 最近滚动容器），`height` prop 指定滚动容器高度；页面级滚动场景请用页面
> `onReachBottom` 自行驱动状态（组件受控工作）。内容计数不可得（MP 端拿不到
> 默认插槽子节点清单），`emptyText` 空态在本端不自动渲染（如需空态请用
> finished + 自渲染 lh-empty）。

## 基础用法

```vue
<template>
  <lh-list
    :loading="loading"
    :finished="finished"
    :error="error"
    :height="260"
    empty-text="暂无订单"
    @load="onLoad"
    @update:error="error = $event"
  >
    <view v-for="item in items" :key="item" class="item">订单 {{ item }}</view>
  </lh-list>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref<number[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)

function onLoad() {
  loading.value = true
  setTimeout(() => {
    for (let i = 0; i < 8; i += 1) items.value.push(items.value.length + 1)
    loading.value = false
    if (items.value.length >= 20) finished.value = true
  }, 600)
}
</script>
```

## Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| loading | 加载中（拉数据前置 true，完成后置 false） | `boolean` | `false` |
| finished | 没有更多（底部渲染语言包文案或 finished 插槽） | `boolean` | `false` |
| error | 加载失败（底部渲染重试入口） | `boolean` | `false` |
| offset | 触底提前量 px（scroll-view 的 lower-threshold） | `number` | `100` |
| immediateCheck | 挂载后检查内容是否不足一屏（不足即触发 load） | `boolean` | `true` |
| height | 滚动容器高度（不传由使用方容器约束） | `number \| string` | — |
| emptyText | 空态文案（本端不自动渲染，见平台差异） | `string` | — |
| ariaLabel | 无障碍名称 | `string` | — |
| customClass | 自定义类名（透传根节点） | `string` | — |
| sx | sx 快速布局属性 | — | — |

## Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| load | 触底（使用方拉数据后改 loading / finished） | — |
| update:error | 重试点击回写（error 受控清零） | `(value: boolean)` |

## Slots

| 名称 | 说明 |
| --- | --- |
| default | 列表内容 |
| loading | 加载中指示（默认 spinner） |
| finished | 「没有更多了」文案（默认走语言包 `list.finished`） |
| error | 错误区（默认「加载失败，点击重试」重试入口） |
| empty | 空态（默认渲染 emptyText） |

## 无障碍

- 根节点 `aria-busy` 反映加载中；可达名称取 `ariaLabel`
