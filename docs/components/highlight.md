# Highlight 文本高亮

文本关键词高亮：按关键词把内容切成普通文本与命中段（`splitByKeywords`，
大小写归一 / 最长匹配 / 非重叠扫描），命中段渲染为 `lh-highlight__mark`。
服务搜索结果摘要、日志关键字标注等场景。

> **平台差异（登记）**：本端无平台特化——切分、命中换算与无障碍标签
> 全部复用 share core 纯函数；视图侧把 Segment[] 渲染为 `text` 段循环
> （uni-app 的 inline 文本节点），mark 视觉由 share 样式源统一承担。

## 基础用法

```vue
<template>
  <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
  <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
</template>
```

## 多关键词与大小写敏感

`keywords` 支持字符串数组；同位置多关键词命中时取最长匹配。
`caseSensitive` 默认 `false`（大小写归一匹配，命中段原样输出）：

```vue
<lh-highlight
  content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
  :keywords="['lh-ui', '跨端组件库', '组件库']"
/>
<lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" case-sensitive />
```

## 内容截断与自定义高亮样式

`maxLength > 0` 时先截断内容并追加 `…`，再切分（省略号位置稳定）；
`highlightClass` / `highlightStyle` 透传到命中段 mark：

```vue
<lh-highlight
  content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
  keywords="双血脉"
  :max-length="20"
/>
<lh-highlight
  content="自定义类名与内联样式"
  keywords="自定义"
  highlight-class="my-highlight"
  highlight-style="color: #B87800; text-decoration: underline;"
/>
```

## Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| content | 文本内容（必填） | `string` | — |
| keywords | 关键词（字符串或数组；空字符串自动忽略） | `string \| string[]` | — |
| caseSensitive | 大小写敏感（false 时大小写归一匹配） | `boolean` | `false` |
| highlightClass | 追加到命中段 mark 的类名 | `string` | — |
| highlightStyle | 命中段 mark 的内联样式字符串 | `string` | — |
| maxLength | 内容最大长度（>0 时截断并追加 `…`，再切分） | `number` | — |
| highlightLabel | 无障碍标签（未传取内容前 40 字摘要） | `string` | — |
| customClass | 自定义类名（透传到根节点） | `string` | — |
| sx | sx 快速布局属性 | `LhSxProps` | — |

## 无障碍

根节点 `aria-label` 默认取内容前 40 字摘要，可用 `highlightLabel` 自定义；
整段无命中时根节点追加 `lh-highlight--plain` 修饰类，供使用方区分「无命中」态。
