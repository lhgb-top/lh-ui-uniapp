<template>
  <demo-page title="Search 搜索框">
    <demo-block title="基础（防抖回写 + confirm-type=search 提交）">
      <lh-search
        v-model="value"
        placeholder="请输入关键词"
        aria-label="搜索商品"
        @search="onSearch"
        @clear="onClear"
      />
      <text class="demo-note">当前值：{{ value || '（空）' }}｜已提交 {{ times }} 次：{{ last || '尚未提交' }}</text>
    </demo-block>

    <demo-block title="方角 + 取消按钮">
      <lh-search
        v-model="value2"
        shape="square"
        cancel-text="取消"
        @cancel="onCancel"
      />
      <text class="demo-note">{{ cancelTip }}</text>
    </demo-block>

    <demo-block title="禁用 / 只读">
      <lh-search model-value="固定词" disabled />
      <lh-search model-value="只读词" readonly />
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref('')
const value2 = ref('口红')
const times = ref(0)
const last = ref('')
const cancelTip = ref('')

function onSearch(v: string) {
  times.value += 1
  last.value = `提交了「${v}」`
}
function onClear() {
  last.value = '已清除'
}
function onCancel() {
  cancelTip.value = '点击了取消'
}
</script>

<style scoped>
.demo-note {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: #8a8a8a;
}
</style>
