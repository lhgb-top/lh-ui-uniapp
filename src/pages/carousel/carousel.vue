<template>
  <demo-page title="Carousel 轮播">
    <demo-block title="基础（items 数据驱动 + item 插槽）">
      <lh-carousel
        :items="banners"
        :height="140"
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
    </demo-block>

    <demo-block title="自动轮播（3s 间隔）">
      <lh-carousel
        :items="banners"
        :height="140"
        :autoplay="3000"
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
    </demo-block>

    <demo-block title="不循环（到边停住）">
      <lh-carousel
        :items="banners"
        :height="140"
        :loop="false"
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
    </demo-block>

    <demo-block title="overlay 叠加指示器 / none 无指示器">
      <lh-carousel
        :items="banners"
        :height="140"
        indicator-position="overlay"
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
      <lh-carousel
        :items="banners"
        :height="120"
        indicator="none"
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
    </demo-block>

    <demo-block title="受控 v-model">
      <lh-carousel
        ref="carouselRef"
        v-model="current"
        :items="banners"
        :height="140"
        @change="onChange"
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
      <lh-button
        size="small"
        @click="goPrev"
      >
        上一页
      </lh-button>
      <lh-button
        size="small"
        @click="goNext"
      >
        下一页
      </lh-button>
      <text class="demo-note">当前页：{{ current }}（change 已触发 {{ changed }} 次）</text>
    </demo-block>

    <demo-block title="禁用">
      <lh-carousel
        :items="banners"
        :height="140"
        :autoplay="2000"
        disabled
      >
        <template #item="{ index, item }">
          <view :class="`carousel-demo-page carousel-demo-page--${index + 1}`">
            <text class="carousel-demo-page__text">{{ item }}</text>
          </view>
        </template>
      </lh-carousel>
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const banners = ['山水第一页', '花鸟第二页', '人物第三页']
const current = ref(0)
const changed = ref(0)

const carouselRef = ref<{ prev: () => void; next: () => void } | null>(null)

function goPrev() {
  carouselRef.value?.prev()
}

function goNext() {
  carouselRef.value?.next()
}

function onChange() {
  changed.value += 1
}
</script>

<style>
.carousel-demo-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #fff;
}

.carousel-demo-page--1 {
  background: #2b4c7c;
}

.carousel-demo-page--2 {
  background: #4c7c2b;
}

.carousel-demo-page--3 {
  background: #7c2b4c;
}

.carousel-demo-page__text {
  font-size: 16px;
}
</style>
