<template>
  <demo-page title="Tabbar 底部标签栏">
    <demo-block title="基础用法（受控 modelValue）">
      <lh-tabbar
        v-model="active"
        :items="baseItems"
      />
      <view class="state-tip">
        当前激活：第 {{ active + 1 }} 项「{{ baseItems[active]?.text }}」
      </view>
    </demo-block>

    <demo-block title="不带图标">
      <lh-tabbar
        v-model="active2"
        :items="textOnlyItems"
      />
    </demo-block>

    <demo-block title="激活态图标切换">
      <lh-tabbar
        v-model="active3"
        :items="iconItems"
      />
    </demo-block>

    <demo-block title="圆点与角标（>99 显示 99+）">
      <lh-tabbar
        v-model="active4"
        :items="badgeItems"
      />
    </demo-block>

    <demo-block title="禁用项（不触发 select）">
      <lh-tabbar
        v-model="active5"
        :items="disabledItems"
      />
    </demo-block>

    <demo-block title="非固定（文档流内联）">
      <lh-tabbar
        v-model="active6"
        :items="baseItems"
        :fixed="false"
      />
    </demo-block>

    <demo-block title="select 事件">
      <view class="event-tip">点击切换项：{{ selectLog || '（未触发）' }}</view>
      <lh-tabbar
        v-model="active7"
        :items="baseItems"
        @select="handleSelect"
      />
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'
import type { LhTabbarItem } from '../../components/lh-tabbar/types'

const active = ref(0)
const active2 = ref(1)
const active3 = ref(0)
const active4 = ref(0)
const active5 = ref(0)
const active6 = ref(1)
const active7 = ref(0)

const baseItems: LhTabbarItem[] = [
  { text: '首页', icon: 'home' },
  { text: '分类', icon: 'menu' },
  { text: '消息', icon: 'bell' },
  { text: '我的', icon: 'user' },
]

const textOnlyItems: LhTabbarItem[] = [{ text: '推荐' }, { text: '关注' }, { text: '热门' }]

const iconItems: LhTabbarItem[] = [
  { text: '首页', icon: 'home', activeIcon: 'star' },
  { text: '搜素', icon: 'search', activeIcon: 'filter' },
  { text: '我的', icon: 'user', activeIcon: 'setting' },
]

const badgeItems: LhTabbarItem[] = [
  { text: '消息', icon: 'bell', badge: 5 },
  { text: '待办', icon: 'file', badge: 120 },
  { text: '提醒', icon: 'warning', dot: true },
  { text: '动效', icon: 'star', badge: true },
]

const disabledItems: LhTabbarItem[] = [
  { text: '可用' },
  { text: '禁用', disabled: true },
  { text: '可用' },
]

const selectLog = ref('')
function handleSelect(index: number, item: LhTabbarItem) {
  selectLog.value = `select(${index}, ${item.text})`
}
</script>

<style scoped>
.state-tip,
.event-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #8a867d;
}
</style>
