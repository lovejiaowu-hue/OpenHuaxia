# 文化官网

入口 index.html；上章 upper.html（先秦至明）、下章 lower.html（明亡后至当代）、番外 extra.html（新明平行世界，以正德天工为正典）、合流 revival.html、大明衣冠 ming.html、知识资产 library.html。纯 HTML/CSS，无需安装依赖，可本地双击。

GitHub Pages：Settings → Pages → Deploy from a branch → main /docs → Save。需管理端设置；提交源码不代表已上线。网站仅发布项目介绍、明确标识的研究框架与设定提案，不展示未审校图稿。

正式知识和数字资产在仓库 knowledge、research、assets、datasets 中维护。

OH-DEMO-001：应主理人要求，官网大明衣冠专题提供 [V2.0 交互技术预览](demos/ming-hanfu-complete.html)。本次仅开放明确标注的原创技术演示，非历史复原定稿，不改变其他未审校图稿的发布要求。源码唯一维护位置为 `docs/demos/`，`demos/` 保留索引与兼容入口。仍需核验 Pages 部署及史料、视觉与授权审校。

## V0.2 升级基线

[完整视觉与产品设计策划](../design/website/V0.2-DESIGN-BRIEF.md) 已由主理人确认存档，作为后续设计、实现和验收参考。已实施 V0.2 视觉技术预览，后续按设计基线精修并验收。

## V0.2 工程说明

- 首页及九个一级页面（新增 `workshop.html`、`about.html`），共享 `css/site.css` 与 `js/site.js`，无外部依赖、无构建步骤。
- `assets/v02/` 存放官网使用的原创 AI 图像技术预览副本，原始设计与生成图保留私有 Drive。首屏、复兴为高清候选，其余六图为裁切预览，不作为最终素材；近代图不是真实历史照片。后续审校及替换保持文件路径稳定。
- 统一导航、移动端菜单、站内栏目搜索；搜索仅检索栏目和主题，不是全文检索。无 JavaScript 时仍保留导航；支持浏览器本地打开。
- 大明衣冠 Demo 不改动；三维模型、礼仪互动馆未上线，仅显示建设计划。
- 上线前按设计基线完成浏览器、移动端、图像、版权及主理人验收；提交 main 后 Pages 实际访问需另行核验。
