/**
 * 文档站预设主题切换 composable（VitePress 站同构复制件）
 *
 * 与 lh-ui-plus 文档站的 useLhPresetTheme 同机制，但不依赖各仓的组件库
 * composable（plus 的在 packages/composables 内，其他仓路径不一）：
 * 直接消费 @lh-ui/share/theme 的纯 TS 能力（LH_THEME_PRESETS /
 * buildPresetStyleText / LH_PRESET_THEME_STYLE_ID），本文件只做
 * 「当前选中状态 + 写 <style> 元素 + localStorage 持久化」的薄封装。
 *
 * 机制要点（与 plus 一致，勿改）：
 * - 预设变量写进 <style id="lh-preset-theme"> 样式表节点（特异性 0,1,0），
 *   不能写 documentElement 内联 style（1,0,0,0 会压过暗色变量表）；
 * - 每次应用把 style 元素挪到 head 末尾，保证在同特异性下胜出；
 * - localStorage 键统一 lh-docs-preset，与 config.ts 的防闪烁脚本同键读写。
 *
 * 复制约定：uniapp / wxapp / alipay 三站的此文件保持逐字节一致
 * （同 docs/.vitepress/composables/useDocsPresetTheme.ts 路径），改动需三端同步。
 */
import { onMounted, ref } from 'vue'
import {
  LH_THEME_PRESETS,
  buildPresetStyleText,
  LH_PRESET_THEME_STYLE_ID,
  type LhThemePresetName,
} from '@lh-ui/share/theme'

const STORAGE_KEY = 'lh-docs-preset'

/** 读取持久化的预设名，未命中或失效时回退默认预设（青花瓷） */
function readStoredPreset(): LhThemePresetName {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && LH_THEME_PRESETS.some((p) => p.name === stored)) return stored
  } catch {
    /* localStorage 不可用时静默失败 */
  }
  return LH_THEME_PRESETS[0].name
}

/**
 * 把预设 vars 写入 <style id="lh-preset-theme"> 并挪到 head 末尾。
 * 与 config.ts 的 FOUC 脚本共用同一个元素（同一机制、同一特异性）。
 */
function applyPreset(name: LhThemePresetName) {
  if (typeof document === 'undefined') return
  const preset = LH_THEME_PRESETS.find((p) => p.name === name)
  if (!preset) return
  let styleEl = document.getElementById(LH_PRESET_THEME_STYLE_ID) as HTMLStyleElement | null
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = LH_PRESET_THEME_STYLE_ID
  }
  styleEl.textContent = buildPresetStyleText(preset.vars)
  document.head.appendChild(styleEl)
}

export function useDocsPresetTheme() {
  const preset = ref<LhThemePresetName>(LH_THEME_PRESETS[0].name)

  const setPreset = (name: LhThemePresetName) => {
    preset.value = name
    applyPreset(name)
    try {
      localStorage.setItem(STORAGE_KEY, name)
    } catch {
      /* localStorage 不可用时静默失败 */
    }
  }

  onMounted(() => {
    preset.value = readStoredPreset()
    applyPreset(preset.value)
  })

  return {
    preset,
    setPreset,
    presets: LH_THEME_PRESETS,
  }
}
