<template>
  <demo-page title="Ellipsis 文本省略">
    <demo-block title="单行 / 多行（CSS line-clamp）">
      <lh-ellipsis :content="longText" />
      <lh-ellipsis :content="longText" :rows="2" />
    </demo-block>

    <demo-block title="middle 位置（JS 截断）">
      <lh-ellipsis :content="longText" position="middle" />
    </demo-block>

    <demo-block title="可展开 / 收起">
      <lh-ellipsis :content="longText" :rows="2" :expandable="true" />
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
const longText = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备，中表里外共十仓。'
</script>

<style scoped>
:deep(.lh-ellipsis) {
  margin-bottom: 8px;
}
</style>
