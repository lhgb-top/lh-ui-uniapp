---
'@lh-ui/uniapp': minor
---

新增 Countdown 倒计时组件（新组件族批次 3 打样）：墙钟差值驱动（后台切换不漂移），
受控直显（v-model，不自驱动）与非受控自走（time + autoStart）双模式；格式化令牌
`DD/HH/mm/ss/S`；纯逻辑在 `@lh-ui/share/core/countdown`，样式来自 share
`styles/countdown` 净化产物（tabular-nums 等宽数字）；模板逐段渲染遵守 Vue2/uniapp
的红线（template v-for 不挂 key）。附演示页（pages/countdown）、docs 页 + 八语言
镜像 + 侧边栏九语言条目、组件 spec；mp-weixin 冒烟复测通过（pages 数 67）。
