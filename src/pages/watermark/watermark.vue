<template>
  <demo-page title="Watermark 水印">
    <demo-block title="文字水印（CSS 网格平铺）">
      <lh-watermark content="lh-ui 家族" :font-size="16" :gap-x="120">
        <view class="watermark-demo-content">
          <text>受保护的内容：水印叠加在本区域之上，不阻断交互。</text>
        </view>
      </lh-watermark>
    </demo-block>

    <demo-block title="全屏 / 禁用">
      <lh-watermark :disabled="true" content="关闭态">
        <view class="watermark-demo-content">
          <text>disabled：不渲染水印层。</text>
        </view>
      </lh-watermark>
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts"></script>

<style scoped>
.watermark-demo-content {
  min-height: 140px;
  padding: 16px;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
  background: #fff;
}
</style>
