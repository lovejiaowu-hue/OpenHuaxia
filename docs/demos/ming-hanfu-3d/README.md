# 大明衣冠 · 3D交互数字图鉴 V3.0-A
独立研发，现有 SVG V2.0 原样保留。当前是工程样衣预览，L1 艺术演绎 / RECONSTRUCTION / draft，不是高精度实物复原。后续目标为高质量人体、实物比例、服装裁片、布料模拟及织物材质精修。
- 道袍：24 个网格部件、23,592 顶点、43,888 三角面，1,040,852 bytes。
- 立领袄裙：28 个网格部件、37,786 顶点、71,208 三角面，1,662,532 bytes。
- 原创参数化 GLB 2.0，生成器 `tools/build-ming-hanfu-3d.mjs`；Node 22 无第三方依赖，`node tools/build-ming-hanfu-3d.mjs` 生成两套模型。网格密度不代表历史精度。中性展示模特非真人；道袍内摆与马面裙裁片为结构示意，尚未精确开衩/搭合。
- Three.js r159，GLTFLoader / OrbitControls / BufferGeometryUtils 本地固定版本（上游 MIT，vendor/LICENSE.txt）；无 CDN、无后端、无需构建。为首轮离线可控选用固定版本，后续升级单独评估。
- 通过 GitHub Pages 或本地 HTTP 访问（`python -m http.server 8000 --directory docs`）；不支持 file:// 模块加载。WebGL 不可用则提示返回二维图鉴。
- 考据见 research/dynasties/ming-hanfu.md 的 O01/O03/O07、C.1 分级及待核项。AI 辅助原创，不使用未经许可馆藏图。技术预览待真实浏览器体验、跨端和文化审校。
