# 大明衣冠 · 3D交互数字图鉴 V3.0-A
独立研发，现有 SVG V2.0 原样保留。当前是工程样衣预览，L1 艺术演绎 / RECONSTRUCTION / draft，不是高精度实物复原。后续目标为高质量人体、实物比例、服装裁片、布料模拟及织物材质精修。
- 道袍：24 个网格部件、23,592 顶点、43,888 三角面，1,040,852 bytes。
- 立领袄裙：28 个网格部件、37,786 顶点、71,208 三角面，1,662,532 bytes。
- 原创参数化 GLB 2.0，生成器 `tools/build-ming-hanfu-3d.mjs`；Node 22 无第三方依赖，`node tools/build-ming-hanfu-3d.mjs` 生成两套模型。网格密度不代表历史精度。中性展示模特非真人；道袍内摆与马面裙裁片为结构示意，尚未精确开衩/搭合。
- Three.js r159，GLTFLoader / OrbitControls / BufferGeometryUtils 本地固定版本（上游 MIT，vendor/LICENSE.txt）；无 CDN、无后端、无需构建。为首轮离线可控选用固定版本，后续升级单独评估。
- 通过 GitHub Pages 或本地 HTTP 访问（`python -m http.server 8000 --directory docs`）；不支持 file:// 模块加载。WebGL 不可用则提示返回二维图鉴。
- 考据见 research/dynasties/ming-hanfu.md 的 O01/O03/O07、C.1 分级及待核项。AI 辅助原创，不使用未经许可馆藏图。技术预览待真实浏览器体验、跨端和文化审校。


## V3.0-BC.1 · 人物与织物候选（2026-12-07）
- 从 MakeHuman hm08 基网格与 asian-male-young / asian-female-young CC0 目标提取头、手解剖网格；上游固定 a8bc2d54ff0ac92e78ff71431b1023eda42bf482，资产来源及 blob 见 manifest；保留上游 CC0 文本，不集成 AGPL 程序。两套各 4280 头部顶点、8504 头部三角面，手部分别 6552/6552 三角面。人物为虚构展示角色，不代表历史人物或族群标准。
- 运行时替换 A 阶段无五官头模及椭球手；增加眼球、发际、肤色；男式袍侧衩实际去除对应面片，女裙侧褶几何加深；程序化丝织纹、PBR sheen、面部/面料特写。并未完成裁片测绘、物理布料模拟、历史织纹、皮肤扫描或实机视觉验收。
- 保留原 GLB 及本地 Three.js，新增两份解剖 JSON；当前下载仍为基础 GLB + JSON 分件，不是完整精修 GLB 导出。生成器 tools/build-ming-portrait-assets.mjs。无外部运行时依赖。
- 已执行源网格拓扑、目标索引、有限数值、索引边界、退化面比例检查；候选分支待浏览器/真机体验、眼手/衣冠穿插检查、Drive 原件归档与历史审校；不声称数字博物馆级已完成。


## V3.0-BC.2 · 人物美术精修技术预览（2026-12-07）
主理人明确每轮研发后合入 main 并提供固定官网验收入口。继承 BC.1 CC0 资产和原 GLB；本轮新增边界感知 Loop 混合细分，头部每套 17,063 顶点 / 34,016 三角面，眼窝四点深度拟合与球面虹膜/瞳孔着色，皮肤/发丝程序化微纹理、男女肤色差异、展陈补光与近景视角。两套细分数据的面数、有限值、索引、眼球前缘与眼窝深度关系已执行检查；未实际 WebGL 渲染验收、无真人扫描或实物测绘。现存衣身、裁片、发冠和手部仍需打磨；Drive 归档及整合 GLB 导出未完成。L1 / RECONSTRUCTION / draft。固定入口 https://lovejiaowu-hue.github.io/OpenHuaxia/demos/ming-hanfu-3d/ 。
