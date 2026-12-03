<template>
  <demo-page title="Navbar 顶部导航栏">
    <demo-block title="基础用法（标题 + 左右文字）">
      <lh-navbar
        title="lh-ui 组件库"
        left-text="返回"
        right-text="编辑"
      />
    </demo-block>

    <demo-block title="图标按钮（默认返回箭头）">
      <lh-navbar
        title="图文详情"
        left-icon="arrow-left"
        right-icon="more"
      />
    </demo-block>

    <demo-block title="图文共存">
      <lh-navbar
        title="消息中心"
        left-text="返回"
        left-icon="arrow-left"
        right-text="设置"
        right-icon="setting"
      />
    </demo-block>

    <demo-block title="无边框">
      <lh-navbar
        title="无边框导航"
        left-text="返回"
        :bordered="false"
      />
    </demo-block>

    <demo-block title="仅标题（左右区不渲染）">
      <lh-navbar title="lh-ui" />
    </demo-block>

    <demo-block title="固定顶部 + 占位">
      <view class="fixed-tip">下方列表滚动时， fixed 导航栏吸顶（占位防塌陷）</view>
      <lh-navbar
        title="固定导航"
        left-text="返回"
        right-text="完成"
        fixed
      />
      <view class="scroll-list">
        <view
          v-for="i in 20"
          :key="i"
          class="scroll-item"
        >
          内容行 {{ i }}
        </view>
      </view>
    </demo-block>

    <demo-block title="具名插槽（left / title / right）">
      <lh-navbar>
        <template #left>
          <view class="slot-btn">自定义左侧</view>
        </template>
        <template #title>
          <text class="slot-title">自定义标题</text>
        </template>
        <template #right>
          <view class="slot-btn">自定义右侧</view>
        </template>
      </lh-navbar>
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'
</script>

<style scoped>
.fixed-tip {
  margin-bottom: 8px;
  font-size: 12px;
  color: #8a867d;
}

.scroll-list {
  height: 240px;
  overflow: auto;
  border: 1px dashed #d8d3cc;
  border-radius: 8px;
}

.scroll-item {
  padding: 10px 12px;
  font-size: 13px;
  color: #2c2c2c;
}

.slot-btn {
  padding: 4px 8px;
  border-radius: 4px;
  background-color: #f2f3f5;
  font-size: 12px;
  color: #2b4c7c;
}

.slot-title {
  font-weight: 600;
  color: #b87800;
}
</style>
