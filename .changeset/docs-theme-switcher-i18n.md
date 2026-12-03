---
'@lh-ui/uniapp': patch
---

文档站统一「主题切换 + 语言切换」工程：
- 新增国风预设色板切换器（青花瓷/松花绿/朱砂/水墨/藤黄）：nav-bar-content-after /
  nav-screen-content-after 插槽挂载，机制对齐 plus 文档站（share
  LH_THEME_PRESETS + buildPresetStyleText 写 `<style id="lh-preset-theme">`，
  localStorage 键 lh-docs-preset，config head 防闪烁脚本）；
- theme/index.ts 由「仅 enhanceApp」升级为 Layout 插槽注入，保留语言菜单
  历史栈补丁；
- style.css 补 `--vp-c-brand*` → `--lh-*` 映射，切换预设时站点外壳整体换色；
- 收口九语言：locale themeConfig 补 nav（指南/组件），vite alias 加
  createLocalShareAliases 守卫；
- 修复切换器语言判断：page.lang 恒 undefined（PageData 无此字段），改用
  useData().lang（按路由解析 locale lang），外语页切换器标题与预设名
  不再固定显示中文。
