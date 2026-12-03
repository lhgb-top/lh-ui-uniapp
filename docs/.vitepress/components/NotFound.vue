<script setup lang="ts">
/**
 * 404 页（VitePress 站同构复制件）
 *
 * 默认主题的 404 只给一行「PAGE NOT FOUND」。本组件增强：当缺失路径命中
 * 某个 locale 前缀、且其中文原文存在时（即「该语言暂无此页译本」的典型情形），
 * 提示「本页暂无该语言译本」并给出中文原文链接与该语言首页链接。
 *
 * 复制约定：wxapp / alipay / uniapp 三站的此文件保持逐字节一致。
 */
import { onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { LOCALE_PAGES } from '../theme/locale-pages'

const { lang } = useData()

const LOCALE_KEYS = ['en', 'zh-TW', 'ja', 'ko', 'es', 'ar', 'fr', 'ru'] as const

const M: Record<string, { title: string; noTranslation: string; viewOriginal: string; home: string }> = {
  'zh-CN': { title: '页面不存在', noTranslation: '本页暂无该语言的译本。', viewOriginal: '查看中文原文', home: '返回首页' },
  'en-US': { title: 'Page not found', noTranslation: 'This page has not been translated into this language yet.', viewOriginal: 'View the original (Chinese)', home: 'Back to home' },
  'zh-TW': { title: '頁面不存在', noTranslation: '本頁暫無該語言的譯本。', viewOriginal: '查看中文原文', home: '返回首頁' },
  'ja-JP': { title: 'ページが見つかりません', noTranslation: 'このページはまだこの言語に翻訳されていません。', viewOriginal: '中国語の原文を見る', home: 'ホームに戻る' },
  'ko-KR': { title: '페이지를 찾을 수 없습니다', noTranslation: '이 페이지는 아직 이 언어로 번역되지 않았습니다.', viewOriginal: '중국어 원문 보기', home: '홈으로' },
  es: { title: 'Página no encontrada', noTranslation: 'Esta página aún no ha sido traducida a este idioma.', viewOriginal: 'Ver el original (chino)', home: 'Volver al inicio' },
  ar: { title: 'الصفحة غير موجودة', noTranslation: 'لم تُترجم هذه الصفحة إلى هذه اللغة بعد.', viewOriginal: 'عرض النص الأصلي (بالصينية)', home: 'العودة إلى الرئيسية' },
  'fr-FR': { title: 'Page introuvable', noTranslation: "Cette page n'a pas encore été traduite dans cette langue.", viewOriginal: "Voir l'original (chinois)", home: "Retour à l'accueil" },
  ru: { title: 'Страница не найдена', noTranslation: 'Эта страница ещё не переведена на этот язык.', viewOriginal: 'Открыть оригинал (китайский)', home: 'На главную' },
}
const t = M[lang.value] ?? M['zh-CN']

const basePath = import.meta.env.BASE_URL

// SSR / SSG 阶段（404.html 静态产物）路径未知，只渲染通用文案；
// 客户端挂载后再按当前 URL 推导「是否缺译本」并给出原文链接
const detail = ref<{ original: string; home: string } | null>(null)

onMounted(() => {
  const basePath = import.meta.env.BASE_URL
  let p = window.location.pathname
  if (basePath !== '/' && p.startsWith(basePath)) p = p.slice(basePath.length)
  else if (p.startsWith('/')) p = p.slice(1)
  p = p.replace(/\.html$/, '').replace(/\/+$/, '')
  const segs = p.split('/')
  if (!segs.length || !(LOCALE_KEYS as readonly string[]).includes(segs[0])) return
  const key = segs[0]
  const rel = segs.slice(1).join('/')
  // 中文原文存在 → 这是「缺译本」而非「根本没这页」
  if (!(LOCALE_PAGES.root ?? []).includes(rel)) return
  detail.value = {
    original: `${basePath}${rel}`,
    home: `${basePath}${key}/`,
  }
})
</script>

<template>
  <div class="lh-notfound">
    <p class="lh-notfound__code">404</p>
    <h1 class="lh-notfound__title">{{ t.title }}</h1>
    <p v-if="detail" class="lh-notfound__hint">{{ t.noTranslation }}</p>
    <p v-if="detail" class="lh-notfound__links">
      <a :href="detail.original">{{ t.viewOriginal }}</a>
      <a :href="detail.home">{{ t.home }}</a>
    </p>
    <p v-else class="lh-notfound__links">
      <a :href="basePath">{{ t.home }}</a>
    </p>
  </div>
</template>

<style scoped>
.lh-notfound {
  max-width: 560px;
  margin: 96px auto 0;
  padding: 0 24px;
  text-align: center;
}

.lh-notfound__code {
  font-size: 64px;
  font-weight: 700;
  line-height: 1;
  color: var(--vp-c-brand, var(--lh-primary-color, #2b4c7c));
}

.lh-notfound__title {
  margin: 16px 0 8px;
  font-size: 22px;
  font-weight: 600;
}

.lh-notfound__hint {
  margin: 0 0 16px;
  color: var(--vp-c-text-2, #666);
}

.lh-notfound__links {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.lh-notfound__links a {
  color: var(--vp-c-brand, var(--lh-primary-color, #2b4c7c));
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
