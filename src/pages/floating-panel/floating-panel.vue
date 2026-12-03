<template>
  <demo-page title="FloatingPanel 悬浮面板">
    <demo-block title="基础用法（默认锚点 [60, '40%']）">
      <button size="mini" @click="toggle">切换档位（当前 {{ base }}）</button>
      <view class="fp-tip">
        <text>面板浮在页面底部，拖拽头部把手吸附到最近锚点</text>
      </view>
    </demo-block>

    <demo-block title="自定义锚点">
      <lh-floating-panel :anchors="[120, 320, 560]" @change="onChange">
        <view class="fp-content">
          <text>三档锚点：120 / 320 / 560 px，拖拽试试</text>
        </view>
      </lh-floating-panel>
    </demo-block>

    <demo-block title="受控档位（v-model）">
      <lh-floating-panel v-model="controlled" :anchors="[80, 400]">
        <view class="fp-content">
          <text>受控档位：{{ controlled }}（点击下方按钮切换）</text>
        </view>
      </lh-floating-panel>
      <view class="fp-actions">
        <button size="mini" @click="controlled = 0">第 0 档</button>
        <button size="mini" @click="controlled = 1">第 1 档</button>
      </view>
    </demo-block>

    <demo-block title="仅头部可拖拽（contentDraggable=false）">
      <lh-floating-panel :anchors="[100, 300]" :content-draggable="false">
        <scroll-view scroll-y class="fp-scroll">
          <text v-for="i in 20" :key="i" class="fp-line">内容行 {{ i }}（内容区不响应拖拽）</text>
        </scroll-view>
      </lh-floating-panel>
    </demo-block>

    <demo-block title="禁用拖拽">
      <lh-floating-panel :anchors="[100, 300]" disabled>
        <view class="fp-content">
          <text>禁用态：指针事件被切断，档位锁定</text>
        </view>
      </lh-floating-panel>
    </demo-block>

    <demo-block title="无安全区留白 + 自定义头部">
      <lh-floating-panel :anchors="[100, 300]" :safe-area-inset-bottom="false">
        <template #header>
          <view class="fp-custom-header">
            <text>自定义头部（拖拽区）</text>
          </view>
        </template>
        <view class="fp-content">
          <text>safeAreaInsetBottom=false，贴底不留白</text>
        </view>
      </lh-floating-panel>
    </demo-block>

    <!-- 基础用法演示面板（页尾常驻） -->
    <lh-floating-panel v-model="base" class="fp-demo-base">
      <view class="fp-content">
        <text>基础用法面板：拖拽把手在 60px 与 40% 视口高度间吸附</text>
      </view>
    </lh-floating-panel>
  </demo-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'

const base = ref(0)
const controlled = ref(0)

function toggle(): void {
  base.value = base.value === 0 ? 1 : 0
}

function onChange(index: number): void {
  console.log('[floating-panel] change', index)
}
</script>

<style scoped>
.fp-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #8a867d;
}

.fp-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.fp-content {
  padding: 12px 16px;
  font-size: 14px;
}

.fp-scroll {
  height: 200px;
}

.fp-line {
  display: block;
  padding: 6px 16px;
  font-size: 14px;
}

.fp-custom-header {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  font-size: 13px;
  color: #4e5969;
}

.fp-demo-base {
  margin-top: 16px;
}
</style>
