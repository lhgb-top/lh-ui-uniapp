<template>
  <demo-page title="Signature 签名">
    <demo-block title="基础用法">
      <lh-signature :height="200" />
    </demo-block>

    <demo-block title="自定义笔色与线宽">
      <lh-signature pen-color="#B87800" :line-width="5" :height="200" />
    </demo-block>

    <demo-block title="画布背景色">
      <lh-signature background-color="#F5F3EE" :height="200" />
    </demo-block>

    <demo-block title="辅助线">
      <lh-signature guideline :height="200" />
    </demo-block>

    <demo-block title="橡皮擦">
      <lh-signature ref="eraserRef" eraser :height="200" />
    </demo-block>

    <demo-block title="禁用">
      <lh-signature disabled :height="200" />
    </demo-block>

    <demo-block title="命令式方法（清空 / 撤销 / 导出）">
      <lh-signature ref="baseRef" :height="200" />
      <view class="sig-actions">
        <button size="mini" @click="onClear">清空</button>
        <button size="mini" @click="onUndo">撤销</button>
        <button size="mini" @click="onExport">导出 dataURL</button>
      </view>
      <view v-if="exportTip" class="sig-tip">
        <text>{{ exportTip }}</text>
      </view>
    </demo-block>

    <demo-block title="事件监听（start / signing / end）">
      <lh-signature :height="160" @start="onStart" @signing="onSigning" @end="onEnd" />
      <view class="sig-tip">
        <text>落笔 {{ startCount }} 次，移动 {{ signingCount }} 点，抬笔 {{ endCount }} 次</text>
      </view>
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'
import type { LhSignatureExposed } from '@/components/lh-signature/types'
import type { LhSignaturePoint } from '@lh-ui/share/core/signature'

const baseRef = ref<LhSignatureExposed | null>(null)
const eraserRef = ref<LhSignatureExposed | null>(null)
const exportTip = ref('')
const startCount = ref(0)
const signingCount = ref(0)
const endCount = ref(0)

function onClear(): void {
  baseRef.value?.clear()
  exportTip.value = '已清空'
}

function onUndo(): void {
  baseRef.value?.undo()
  exportTip.value = baseRef.value?.isEmpty() ? '画布为空' : '已撤销上一笔'
}

function onExport(): void {
  const url = baseRef.value?.toDataURL('image/png') ?? ''
  exportTip.value = url ? `导出成功（dataURL 长度 ${url.length}）` : '导出失败（画布不可用）'
}

function onStart(_point: LhSignaturePoint): void {
  startCount.value += 1
}

function onSigning(_point: LhSignaturePoint): void {
  signingCount.value += 1
}

function onEnd(): void {
  endCount.value += 1
}
</script>

<style scoped>
.sig-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.sig-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #8a867d;
}
</style>
