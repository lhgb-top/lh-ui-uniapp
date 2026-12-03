---
'@lh-ui/uniapp': minor
---

# 加列小红书小程序端（M-w14，实验性），全端冒烟升级 11 端

- **平台加列**：`@dcloudio/uni-mp-xhs` 已随 alpha 全家桶钉同构建号
  （`3.0.0-alpha-5030620261106001`）；dev/build:mp-xhs 脚本、dep-check 登记、
  build-smoke TARGETS + SCAN_EXTENSIONS 增 `.xhsml/.xhss`（小红书模板/样式扩展名）、
  manifest.json `mp-xhs` 节、platform.ts `LH_IS_MP_XHS` 编译期常量
- **保守口径**：能力按快手同列（WXSS 最严口径 + 弹层页内 fixed），root-portal
  支持度未取证不进白名单；真机回归留使用者（`docs/guide/platform.md` 已登记）
- **360 小程序终局登记**：本轮「扩平台」复核确认上游无 vue3 编译包（计划 D-15），
  平台矩阵标注为最终不可得端，不再挂待办
- **全端冒烟实测（2026-11-14）**：10 端全部通过（h5/mp-weixin 稳定 + 8 实验端），
  加列后 11 端；端级断言（入口文件齐 / pages↔产物 / 无残留条件编译指令）全绿
