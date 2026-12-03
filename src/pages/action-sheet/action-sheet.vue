<template>
  <demo-page title="ActionSheet 动作面板">
    <demo-block title="基础用法（v-model 受控）">
      <lh-button @click="visible1 = true">打开动作面板</lh-button>
      <lh-action-sheet
        v-model="visible1"
        title="选择操作"
        :items="baseItems"
        @select="handleSelect"
      />
      <view class="event-tip">选择结果：{{ selectLog || '（未选择）' }}</view>
    </demo-block>

    <demo-block title="带二级说明（subname）">
      <lh-button @click="visible2 = true">打开</lh-button>
      <lh-action-sheet
        v-model="visible2"
        :items="subItems"
      />
    </demo-block>

    <demo-block title="分组（group key 相邻划分）">
      <lh-button @click="visible3 = true">打开</lh-button>
      <lh-action-sheet
        v-model="visible3"
        title="文件操作"
        :items="groupItems"
      />
    </demo-block>

    <demo-block title="禁用项与危险色">
      <lh-button @click="visible4 = true">打开</lh-button>
      <lh-action-sheet
        v-model="visible4"
        :items="dangerItems"
      />
    </demo-block>

    <demo-block title="禁止点遮罩关闭">
      <lh-button @click="visible5 = true">打开</lh-button>
      <lh-action-sheet
        v-model="visible5"
        title="只能选不能点遮罩"
        :items="baseItems"
        :close-on-click-mask="false"
      />
    </demo-block>

    <demo-block title="隐藏取消按钮（cancel-text 空串）">
      <lh-button @click="visible6 = true">打开</lh-button>
      <lh-action-sheet
        v-model="visible6"
        :items="baseItems"
        cancel-text=""
      />
    </demo-block>

    <demo-block title="取消事件">
      <lh-button @click="visible7 = true">打开</lh-button>
      <lh-action-sheet
        v-model="visible7"
        :items="baseItems"
        @cancel="handleCancel"
      />
      <view class="event-tip">{{ cancelLog || '（未取消）' }}</view>
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'
import type { LhActionSheetItem } from '../../components/lh-action-sheet/types'

const visible1 = ref(false)
const visible2 = ref(false)
const visible3 = ref(false)
const visible4 = ref(false)
const visible5 = ref(false)
const visible6 = ref(false)
const visible7 = ref(false)

const baseItems: LhActionSheetItem[] = [{ name: '选项一' }, { name: '选项二' }, { name: '选项三' }]

const subItems: LhActionSheetItem[] = [
  { name: '拍照', subname: '使用相机拍摄' },
  { name: '从相册选择', subname: '选择本地图片' },
  { name: '保存图片', subname: '下载到本地相册' },
]

const groupItems: LhActionSheetItem[] = [
  { name: '复制', group: 'edit' },
  { name: '剪切', group: 'edit' },
  { name: '分享', group: 'share' },
  { name: '导出', group: 'share' },
]

const dangerItems: LhActionSheetItem[] = [
  { name: '编辑' },
  { name: '不能选', disabled: true },
  { name: '删除', color: 'danger' },
]

const selectLog = ref('')
const cancelLog = ref('')

function handleSelect(item: LhActionSheetItem, index: number) {
  selectLog.value = `select(${item.name}, ${index})`
}

function handleCancel() {
  cancelLog.value = 'cancel 已触发'
}
</script>

<style scoped>
.event-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #8a867d;
}
</style>
