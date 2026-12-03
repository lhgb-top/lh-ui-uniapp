<template>
  <demo-page title="Barcode 条形码">
    <demo-block title="CODE128 基础用法">
      <lh-barcode
        value="lh-ui-1234"
        show-text
      />
    </demo-block>

    <demo-block title="CODE128 纯数字">
      <lh-barcode
        value="20261125001"
        show-text
      />
    </demo-block>

    <demo-block title="CODE128 混合内容">
      <lh-barcode
        value="A1-b2*C3"
        show-text
      />
    </demo-block>

    <demo-block title="EAN-13（12 位补校验位 / 13 位校验）">
      <lh-barcode
        value="690123456789"
        type="EAN13"
        show-text
      />
      <lh-barcode
        value="6951234567892"
        type="EAN13"
        show-text
      />
    </demo-block>

    <demo-block title="条高与静区">
      <lh-barcode
        value="lh-ui"
        :height="96"
        :margin="4"
        show-text
      />
      <lh-barcode
        value="lh-ui"
        :height="48"
        :margin="20"
        show-text
      />
    </demo-block>

    <demo-block title="自定义颜色">
      <lh-barcode
        value="lh-ui"
        color="#2B4C7C"
        show-text
      />
      <lh-barcode
        value="lh-ui"
        color="#FFFFFF"
        bg-color="#2B4C7C"
        show-text
      />
    </demo-block>

    <demo-block title="不显示可读数字">
      <lh-barcode value="lh-ui" />
    </demo-block>

    <demo-block title="空值空态">
      <lh-barcode :value="''" />
    </demo-block>

    <demo-block title="编码异常降级（EAN13 校验位不匹配）">
      <lh-barcode
        value="6901234567890"
        type="EAN13"
        show-text
      />
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'
</script>

<style scoped>
:deep(.lh-barcode) {
  margin-right: 16px;
  margin-bottom: 8px;
}
</style>
