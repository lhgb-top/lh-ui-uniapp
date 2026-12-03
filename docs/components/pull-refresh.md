# PullRefresh 下拉刷新

下拉刷新：手势状态机 pulling → loosing → loading → success，位移换算与
状态机全部消费 `@lh-ui/share/core/pull-refresh` 纯逻辑。本端滚动载体是
组件自渲染的 scroll-view（`refresher-enabled` 系列 prop，不手写手势）。

> **平台差异（登记）**：uniapp/wxapp 用 scroll-view refresher 事件映射；
> alipay 端无 refresher，降级为页面级 `onPullDownRefresh`（登记页面级用法）；
> web 三端为 touch 手势。

## 基础用法

```vue
<template>
  <lh-pull-refresh v-model="refreshing" :head-height="50" @refresh="onRefresh">
    <view v-for="item in items" :key="item">条目 {{ item }}</view>
  </lh-pull-refresh>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])

function onRefresh() {
  setTimeout(() => {
    items.value = [1, 2, 3].map((i) => i + 3)
    refreshing.value = false // 拉完置 false
  }, 800)
}
</script>
```

## 自定义头部

`head` 具名插槽替换默认文案提示（作用域参数 `{ state }`）：

```vue
<lh-pull-refresh v-model="refreshing">
  <template #head="{ state }">
    <text v-if="state === 'loading'">加载中…</text>
    <text v-else>下拉刷新</text>
  </template>
  <view>内容</view>
</lh-pull-refresh>
```

## 禁用

```vue
<lh-pull-refresh :model-value="false" disabled />
```

## Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| modelValue | 刷新中（受控，v-model） | `boolean` | `false` |
| headHeight | 头部高度 / 触发阈值 px（映射 refresher-threshold） | `number` | `50` |
| pullingText | 下拉提示（未传走语言包 pullRefresh.pulling） | `string` | — |
| loosingText | 释放提示（未传走语言包 pullRefresh.loosing） | `string` | — |
| loadingText | 刷新中提示（未传走语言包 pullRefresh.loading） | `string` | — |
| successText | 成功提示（未传走语言包 pullRefresh.success） | `string` | — |
| disabled | 禁用下拉（refresher-enabled=false） | `boolean` | `false` |
| customClass | 自定义类名（透传到根节点） | `string` | — |
| sx | sx 快速布局属性 | `LhSxProps` | — |

## Events

| 事件 | 说明 | 载荷 |
| --- | --- | --- |
| update:modelValue | 刷新态变化（触发 / 结束刷新回写，v-model 路径） | `value: boolean` |
| refresh | 到顶触发刷新（使用方拉数据后置 modelValue=false） | — |

## Slots

| 名称 | 说明 |
| --- | --- |
| default | 页面内容 |
| head | 自定义头部（作用域参数 `{ state }`） |

## 无障碍

根节点 `aria-busy` 反映刷新中。
