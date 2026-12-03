---
'@lh-ui/uniapp': minor
---

新增 `LhHighlight` 组件：文本关键词高亮，按关键词把内容切成普通文本与命中段（`splitByKeywords`，大小写归一 / 最长匹配 / 非重叠扫描），命中段渲染为 `lh-highlight__mark`。支持字符串或数组关键词、caseSensitive、maxLength 截断（>0 先截断追加 `…` 再切分）、highlightClass/highlightStyle 命中段透传、aria 无障碍标签与无命中 `--plain` 修饰。切分与命中换算消费 `@lh-ui/share/core/highlight` 纯函数，无平台特化、无事件。含 demo 页（pages/highlight）+ docs 九语言页面 + 注册表守卫 + 9 例组件测试。
