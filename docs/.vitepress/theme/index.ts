import { h } from 'vue'
import type { Theme } from 'vitepress'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import PresetThemeSwitcher from '../components/PresetThemeSwitcher.vue'
import NotFound from '../components/NotFound.vue'
import { LOCALE_PAGES } from './locale-pages'
import './style.css'

// 语言菜单的目标页存在性：locale-pages.ts 由 config.ts 构建期扫描生成
//（见 config.ts 注释）。VitePress 语言菜单按「当前页路径 + 目标 locale 前缀」
// 纯字符串拼链接、零存在性校验，译本缺页时切语言会 404（线上再被 nginx
// try_files 兜底成中文首页）——故在此拦截并回退到目标语言首页。
const LOCALE_KEYS = ['en', 'zh-TW', 'ja', 'ko', 'es', 'ar', 'fr', 'ru'] as const

/** 把 URL 路径拆成 { localeKey, 页面相对路径 }；根路径映射为 path '' */
function splitLocalePath(pathname: string, basePath: string) {
  let p = pathname
  if (basePath !== '/' && p.startsWith(basePath)) p = p.slice(basePath.length)
  else if (p.startsWith('/')) p = p.slice(1)
  p = p.replace(/\.html$/, '').replace(/\/+$/, '')
  const segs = p.split('/')
  if (segs.length && (LOCALE_KEYS as readonly string[]).includes(segs[0])) {
    return { key: segs[0], path: segs.slice(1).join('/') }
  }
  return { key: 'root', path: p }
}

/** 语言菜单的目标页在该语言是否存在（兜底：清单缺失视为不存在 → 回退首页） */
export function localePageExists(pathname: string, basePath: string): boolean {
  const { key, path } = splitLocalePath(pathname, basePath)
  return (LOCALE_PAGES[key] ?? []).includes(path)
}

// 语言切换不入历史栈：默认主题语言菜单是原生 <a href>，点击整页载入并 push 一条历史；
// 同一页面试 N 种语言就堆 N 条，back 只能逐语言退。捕获阶段拦截语言菜单内的同源链接改用
// location.replace——同样整页载入，但不留历史条目，back 直达切换前的页面（2026-10-15）。
// 若目标语言缺当前页的译本，则 replace 到该语言首页，而不是让链接 404。
function setupLocaleReplaceNavigation() {
  if (typeof document === 'undefined') return
  document.addEventListener(
    'click',
    (e) => {
      const link = (e.target as HTMLElement | null)?.closest('a')
      if (!link) return
      if (!link.closest('.VPNavBarTranslations, .VPNavScreenTranslations')) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return
      let url: URL
      try {
        url = new URL(link.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      e.preventDefault()
      const basePath = import.meta.env.BASE_URL
      if (!localePageExists(url.pathname, basePath)) {
        const { key } = splitLocalePath(url.pathname, basePath)
        window.location.replace(key === 'root' ? basePath : `${basePath}${key}/`)
        return
      }
      window.location.replace(url.href)
    },
    true,
  )
}

// 本站是纯静态文档站（不做活渲染：uni-app 组件需要 uni 编译链），demo 一律单围栏代码块；
// 交互演示留给各端 demo 工程（pnpm dev:h5）。主题定制仅预设主题切换器：
// 经 Layout 插槽挂进导航栏（桌面端 nav-bar-content-after，移动端抽屉 nav-screen-content-after），
// 机制同 lh-ui-plus 文档站，详见 components/PresetThemeSwitcher.vue
const customTheme: Theme = {
  extends: DefaultTheme,
  // VitePress 主题 NotFound 键已废弃且 dev 下不可靠（实测 dev 环境仍渲染默认 404），
  // 官方推荐改为在 Layout 里按 page.isNotFound 渲染自定义 404（dev/prod、SSR/客户端一致）
  Layout: () => {
    const { page } = useData()
    if (page.value.isNotFound) return h(NotFound)
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(PresetThemeSwitcher),
      'nav-screen-content-after': () => h(PresetThemeSwitcher),
    })
  },
  enhanceApp() {
    setupLocaleReplaceNavigation()
  },
} satisfies Theme

export default customTheme
