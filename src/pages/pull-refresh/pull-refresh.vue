<template>
  <demo-page title="PullRefresh 下拉刷新">
    <demo-block title="scroll-view refresher（松手触发）">
      <view class="pull-demo-scroll">
        <lh-pull-refresh
          v-model="refreshing"
          :head-height="50"
          @refresh="onRefresh"
        >
          <view v-for="item in items" :key="item" class="pull-demo-item">
            <text>条目 {{ item }}</text>
          </view>
        </lh-pull-refresh>
      </view>
      <text class="demo-note">{{ items.length }} 条 · 已刷新 {{ times }} 次</text>
    </demo-block>

    <demo-block title="禁用">
      <lh-pull-refresh :model-value="false" disabled>
        <view class="pull-demo-item"><text>内容（禁用下拉）</text></view>
      </lh-pull-refresh>
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const refreshing = ref(false)
const items = ref<number[]>([1, 2, 3])
const times = ref(0)

function onRefresh() {
  setTimeout(() => {
    times.value += 1
    items.value = [1, 2, 3].map((i) => i + times.value * 3)
    refreshing.value = false
  }, 800)
}
</script>

<style scoped>
.pull-demo-scroll {
  max-height: 220px;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  padding: 0 12px;
}

.pull-demo-item {
  padding: 10px 0;
  border-bottom: 1px dashed #e5e6eb;
}

.demo-note {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: #8a8a8a;
}
</style>
