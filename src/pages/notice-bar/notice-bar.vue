<template>
  <demo-page title="NoticeBar 公告栏">
    <demo-block title="基础用法（默认跑马灯）">
      <lh-notice-bar text=" lh-ui 琉璃瓦组件库：一套 core，多端同构渲染 " />
    </demo-block>

    <demo-block title="静止模式（mode=none）">
      <lh-notice-bar
        text="系统维护中，暂不支持修改"
        mode="none"
      />
    </demo-block>

    <demo-block title="可关闭（closeable）">
      <lh-notice-bar
        text="本条公告可以点击右侧按钮关闭"
        closeable
      />
    </demo-block>

    <demo-block title="自定义速率（speed px/s）">
      <lh-notice-bar
        text="滚动速率 30px/s，慢速播报"
        :speed="30"
      />
      <lh-notice-bar
        text="滚动速率 120px/s，快速播报"
        :speed="120"
      />
    </demo-block>

    <demo-block title="首播延迟（delay ms）">
      <lh-notice-bar
        text="延迟 2 秒后开始滚动"
        :delay="2000"
      />
    </demo-block>

    <demo-block title="多行逐条轮播（换行分隔）">
      <lh-notice-bar :text="multiText" />
    </demo-block>

    <demo-block title="左侧图标（left-icon）">
      <lh-notice-bar
        text="自定义通告图标（warning）"
        left-icon="warning"
      />
      <lh-notice-bar
        text="空串可隐藏左侧图标"
        left-icon=""
      />
    </demo-block>

    <demo-block title="事件（close / replay）">
      <view class="event-tip">点击文案 replay、点击关闭按钮 close</view>
      <view class="event-tip">{{ eventLog || '（未触发）' }}</view>
      <lh-notice-bar
        text="点击我可以重新播放（replay）"
        closeable
        @close="logEvent('close')"
        @replay="logEvent('replay')"
      />
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'

const multiText = '第一条公告：新版本已发布\n第二条公告：请及时更新\n第三条公告：了解更多请查看文档'

const eventLog = ref('')
function logEvent(name: string) {
  eventLog.value = `${name} 已触发`
}
</script>

<style scoped>
.event-tip {
  margin-bottom: 8px;
  font-size: 12px;
  color: #8a867d;
}
</style>
