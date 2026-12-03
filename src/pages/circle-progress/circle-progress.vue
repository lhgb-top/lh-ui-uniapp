<template>
  <demo-page title="CircleProgress 进度环">
    <demo-block title="基础用法">
      <lh-circle-progress :model-value="40" />
    </demo-block>

    <demo-block title="尺寸与描边宽度">
      <lh-circle-progress :model-value="60" :size="80" :stroke-width="4" />
      <lh-circle-progress :model-value="60" :size="140" :stroke-width="12" />
    </demo-block>

    <demo-block title="自定义颜色与轨道色">
      <lh-circle-progress :model-value="70" color="#B87800" track-color="#F0EBE2" />
      <lh-circle-progress
        :model-value="70"
        color="#5B8C5A"
        track-color="transparent"
        linecap="butt"
      />
    </demo-block>

    <demo-block title="渐变色（数组 ≥2 项）">
      <lh-circle-progress :model-value="80" :color="['#2B4C7C', '#C4A35A']" />
      <lh-circle-progress :model-value="80" :color="['#5B8C5A', '#C4A35A', '#B23A3A']" />
    </demo-block>

    <demo-block title="逆时针与起始角度">
      <lh-circle-progress :model-value="55" :clockwise="false" />
      <lh-circle-progress :model-value="55" :start-angle="90" />
      <lh-circle-progress :model-value="55" :start-angle="135" :clockwise="false" />
    </demo-block>

    <demo-block title="自定义文案（format 与 slot）">
      <lh-circle-progress :model-value="42" :format="(v: number) => `${v} 分`" />
      <lh-circle-progress :model-value="100">
        <text class="demo-done">完成</text>
      </lh-circle-progress>
      <lh-circle-progress :model-value="30" :show-text="false" />
    </demo-block>

    <demo-block title="钳制（超出 0-100 范围）">
      <lh-circle-progress :model-value="150" />
      <lh-circle-progress :model-value="-20" />
    </demo-block>

    <demo-block title="无障碍标签">
      <lh-circle-progress :model-value="66" label="上传进度" />
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'
</script>

<style scoped>
:deep(.lh-circle-progress) {
  margin-right: 16px;
  margin-bottom: 8px;
}

.demo-done {
  color: #5B8C5A;
  font-weight: 600;
}
</style>
