<template>
  <demo-page title="List 滚动列表">
    <demo-block title="触底加载（scroll-view 载体）">
      <view class="list-demo-scroll">
        <lh-list
          :loading="loading"
          :finished="finished"
          :error="error"
          :height="260"
          empty-text="暂无订单"
          @load="onLoad"
          @update:error="onErrorUpdate"
        >
          <view
            v-for="item in items"
            :key="item"
            class="list-demo-item"
          >
            <text>订单 {{ item }}</text>
          </view>
        </lh-list>
      </view>
      <text class="demo-note">已加载 {{ items.length }} 条（每页 8 条，共 20 条，第一次触底模拟失败可重试）</text>
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ref<number[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)
let attempts = 0

function onLoad() {
  attempts += 1
  if (attempts === 1) {
    error.value = true
    return
  }
  loading.value = true
  setTimeout(() => {
    for (let i = 0; i < 8; i += 1) {
      items.value.push(items.value.length + 1)
    }
    loading.value = false
    if (items.value.length >= 20) finished.value = true
  }, 600)
}

function onErrorUpdate(value: boolean) {
  error.value = value
}
</script>

<style>
.list-demo-scroll {
  border: 1px solid #e5e0d5;
  border-radius: 8px;
  padding: 0 12px;
}

.list-demo-item {
  padding: 10px 0;
  border-bottom: 1px dashed #e5e0d5;
}
</style>
