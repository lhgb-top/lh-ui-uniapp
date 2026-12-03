<template>
  <demo-page title="Countdown 倒计时">
    <demo-block title="基础（非受控自走）">
      <lh-countdown :time="2 * 3600 * 1000" />
      <lh-countdown
        :time="90 * 1000"
        format="mm:ss"
      />
    </demo-block>

    <demo-block title="天 + 毫秒格式">
      <lh-countdown
        :time="26 * 3600 * 1000 + 1500"
        format="DD天HH:mm:ss.S"
        millisecond
      />
    </demo-block>

    <demo-block title="受控直显">
      <lh-countdown
        v-model="controlled"
        @finish="onFinish"
      />
      <lh-button
        size="small"
        @click="tick"
      >
        -1s
      </lh-button>
      <text class="demo-note">受控直显：{{ controlled }}ms（组件不自驱动）{{ finished ? ' · 已归零' : '' }}</text>
    </demo-block>

    <demo-block title="禁用">
      <lh-countdown
        :model-value="65_000"
        disabled
      />
    </demo-block>
  </demo-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const controlled = ref(65_000)
const finished = ref(false)

function tick() {
  controlled.value = Math.max(0, controlled.value - 1000)
}

function onFinish() {
  finished.value = true
}
</script>
