<template>
  <demo-page title="IndexBar 索引栏">
    <demo-block title="索引栏（点击 / 触摸定位分组）">
      <view class="index-demo-scroll">
        <lh-index-bar :index-list="['A', 'B', 'C']" @select="onSelect">
          <lh-index-bar-group
            v-for="key in ['A', 'B', 'C']"
            :key="key"
            :index="key"
          >
            <lh-index-bar-item
              v-for="name in groups[key]"
              :key="name"
            >
              <text>{{ name }}</text>
            </lh-index-bar-item>
          </lh-index-bar-group>
        </lh-index-bar>
      </view>
      <text class="demo-note">当前索引：{{ current || '—' }}</text>
    </demo-block>

    <demo-block title="自定义高亮色">
      <view class="index-demo-scroll">
        <lh-index-bar :index-list="['甲', '乙', '丙']" highlight-color="#c0392b">
          <lh-index-bar-group index="甲">
            <lh-index-bar-item><text>甲一</text></lh-index-bar-item>
          </lh-index-bar-group>
          <lh-index-bar-group index="乙">
            <lh-index-bar-item><text>乙一</text></lh-index-bar-item>
          </lh-index-bar-group>
          <lh-index-bar-group index="丙">
            <lh-index-bar-item><text>丙一</text></lh-index-bar-item>
          </lh-index-bar-group>
        </lh-index-bar>
      </view>
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const current = ref('')
const groups: Record<string, string[]> = {
  A: ['阿白', '阿黄'],
  B: ['柏舟', '薄荷'],
  C: ['春日', '椿'],
}

function onSelect(index: string) {
  current.value = index
}
</script>

<style scoped>
.index-demo-scroll {
  max-height: 220px;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

.demo-note {
  display: block;
  margin-top: 8px;
  font-size: 12px;
  color: #8a8a8a;
}
</style>
