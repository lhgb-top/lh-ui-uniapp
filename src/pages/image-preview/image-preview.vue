<template>
  <demo-page title="ImagePreview 图片预览">
    <demo-block title="基础用法（触发器包裹）">
      <!-- 薄壳形态：组件本身不渲染遮罩，渲染 default slot 作为触发器包裹；
           open() 拉起 uni.previewImage 原生预览（缩放与滑动原生提供） -->
      <lh-image-preview
        ref="basicRef"
        v-model="basicIndex"
        :images="images"
      >
        <button @click="basicRef?.open()">预览（默认第 1 张）</button>
      </lh-image-preview>
      <text class="demo-state">当前下标：{{ basicIndex < 0 ? '已关闭' : basicIndex + 1 }}</text>
    </demo-block>

    <demo-block title="指定起始下标">
      <button @click="basicRef?.open(2)">从第 3 张预览</button>
      <button @click="basicRef?.open(-1)">下标 -1 归一到末张</button>
    </demo-block>

    <demo-block title="列表场景（ 点击缩略图预览对应图）">
      <view class="thumb-list">
        <view
          v-for="(src, i) in images"
          :key="i"
          class="thumb-item"
          @click="basicRef?.open(i)"
        >
          <image
            class="thumb-item__img"
            :src="src"
            mode="aspectFill"
          />
          <text class="thumb-item__label">第 {{ i + 1 }} 张</text>
        </view>
      </view>
    </demo-block>

    <demo-block title="非循环（loop=false）">
      <button @click="looplessRef?.open(5)">open(5) 钳制到末张</button>
      <lh-image-preview
        ref="looplessRef"
        :images="images"
        :loop="false"
      />
    </demo-block>

    <demo-block title="受控关闭（close 方法）">
      <button @click="basicRef?.close()">close() 置 -1 并抛 close</button>
      <text class="demo-state">无原生关闭 API：关闭只同步受控态，
        原生预览页由用户手势返回收口（登记差异）</text>
    </demo-block>

    <demo-block title="空列表守卫">
      <button @click="emptyRef?.open()">空 images 时 open 静默跳过</button>
      <lh-image-preview
        ref="emptyRef"
        :images="[]"
      />
    </demo-block>
  </demo-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import DemoPage from '../../shared/demo-page.vue'
import DemoBlock from '../../shared/demo-block.vue'

/** 组件暴露的命令式方法口径（defineExpose） */
type ImagePreviewHandle = {
  open: (index?: number) => void
  close: () => void
}

const basicRef = ref<ImagePreviewHandle | null>(null)
const looplessRef = ref<ImagePreviewHandle | null>(null)
const emptyRef = ref<ImagePreviewHandle | null>(null)

const basicIndex = ref(-1)

// 演示用占位图（实际项目换成自己的资源地址；小程序开发工具需勾选
// 「不校验合法域名」或把域名加入 downloadFile 合法域名后才能加载外链图）
const images = [
  'https://picsum.photos/600/400?random=1',
  'https://picsum.photos/600/400?random=2',
  'https://picsum.photos/600/400?random=3',
  'https://picsum.photos/600/400?random=4',
]
</script>

<style scoped>
button {
  margin-right: 12px;
  margin-bottom: 8px;
}

.demo-state {
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: #8a8578;
}

.thumb-list {
  display: flex;
  flex-wrap: wrap;
}

.thumb-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 12px;
  margin-bottom: 8px;
}

.thumb-item__img {
  width: 110px;
  height: 80px;
  border-radius: 4px;
}

.thumb-item__label {
  margin-top: 4px;
  font-size: 12px;
  color: #8a8578;
}
</style>
