<template>
  <demo-page title="Highlight 文本高亮">
    <demo-block title="基础用法（单关键词）">
      <lh-highlight content="lh-ui 是一个跨端组件库家族" keywords="跨端" />
    </demo-block>

    <demo-block title="大小写不敏感（默认）">
      <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" />
    </demo-block>

    <demo-block title="大小写敏感">
      <lh-highlight content="LH-UI 跨端组件库，lh-ui 家族" keywords="lh-ui" :case-sensitive="true" />
    </demo-block>

    <demo-block title="多关键词（最长匹配优先）">
      <lh-highlight
        content="lh-ui 跨端组件库家族，双血脉架构，八仓齐发"
        :keywords="['lh-ui', '跨端组件库', '组件库']"
      />
    </demo-block>

    <demo-block title="内容截断（maxLength）">
      <lh-highlight
        content="lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发"
        keywords="双血脉"
        :max-length="20"
      />
    </demo-block>

    <demo-block title="自定义高亮样式">
      <lh-highlight
        content="自定义类名与内联样式"
        keywords="自定义"
        highlight-class="my-highlight"
        highlight-style="color: #B87800; text-decoration: underline;"
      />
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts"></script>

<style scoped>
:deep(.lh-highlight) {
  margin-bottom: 8px;
}
</style>
