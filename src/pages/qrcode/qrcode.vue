<template>
  <demo-page title="Qrcode 二维码">
    <demo-block title="基础用法">
      <lh-qrcode value="https://www.lhgb.top" />
    </demo-block>

    <demo-block title="尺寸">
      <lh-qrcode value="lh-ui" :size="80" />
      <lh-qrcode value="lh-ui" :size="160" />
    </demo-block>

    <demo-block title="纠错级别">
      <lh-qrcode value="https://www.lhgb.top" level="L" />
      <lh-qrcode value="https://www.lhgb.top" level="M" />
      <lh-qrcode value="https://www.lhgb.top" level="Q" />
      <lh-qrcode value="https://www.lhgb.top" level="H" />
    </demo-block>

    <demo-block title="指定版本与静默区">
      <lh-qrcode value="lh-ui" :version="5" />
      <lh-qrcode value="lh-ui" :margin="1" />
      <lh-qrcode value="lh-ui" :version="2" :margin="0" />
    </demo-block>

    <demo-block title="自定义颜色">
      <lh-qrcode value="https://www.lhgb.top" color="#2B4C7C" />
      <lh-qrcode value="https://www.lhgb.top" color="#B87800" bg-color="#F5F3EE" />
      <lh-qrcode value="https://www.lhgb.top" color="#FFFFFF" bg-color="#2B4C7C" />
    </demo-block>

    <demo-block title="中文与长文本（UTF-8 字节模式）">
      <lh-qrcode value=" lh-ui · 琉璃瓦组件库 " />
      <lh-qrcode
        value="https://www.lhgb.top/guide/quick-start.html?from=uniapp-demo&scene=128&stamp=20261115"
      />
    </demo-block>

    <demo-block title="空值空态">
      <lh-qrcode :value="''" />
    </demo-block>

    <demo-block title="超容量降级空态">
      <lh-qrcode :value="longText" :size="160" />
    </demo-block>

    <demo-block title="无障碍标签">
      <lh-qrcode value="https://www.lhgb.top" custom-class="demo-qrcode" />
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'

// v40-H 最大容量 1273 字节，3000 字节故意超容量 → 编码异常降级空态
const longText = 'lh-ui'.repeat(600)
</script>

<style scoped>
:deep(.lh-qrcode) {
  margin-right: 16px;
  margin-bottom: 8px;
}

.demo-qrcode {
  border: 1px dashed #b5b1a8;
}
</style>
