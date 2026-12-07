# OH-3D-D.1-A · Agent 41 接管及首轮执行记录

2026-12-07。主理人授权接管 Agent 41，继续打磨现有三套男装。原十张定稿冻结，先 M01。现有 BC.6-M.5 展厅保持不变。

## 实际完成

- 从已有 Drive 归档对应的本地原件读取 M01 正侧背，三张均1024×1536 PNG，逐一计算实际 SHA-256，视觉核对：靛蓝暗花、白护领、黑巾帽，正面一手略露、另一手藏于袖内，侧面面向画面右侧，背面长袍及浅色内层。输入清单 [M01-PILOT-INPUTS.json](M01-PILOT-INPUTS.json)。侧面应按服务角度定义核对，不能凭空补第四视图。
- Chat 容器实测：5 CPU；PyTorch 已安装，CUDA/MPS 均不可用；未找到 Blender/bpy；huggingface.co DNS 解析失败。无法在当前容器运行需要 GPU 的专业生成模型。
- 查阅官方候选：[Hunyuan3D-2](https://github.com/Tencent-Hunyuan/Hunyuan3D-2) 有2mv多视图形状模型；[许可证](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE) 为社区许可，不能当 MIT；[TRELLIS.2](https://github.com/microsoft/TRELLIS.2) 官方需至少24GB NVIDIA显存，单图PBR GLB；[Meshy多视图文档](https://www.meshy.ai/tutorials/multi-view-image-to-3d) 多视图需付费 Pro；[Tripo多视图](https://www.tripo3d.ai/features/image-to-3d-model) 支持固定多角度输入、GLB与PBR，免费额度和下载/输出许可须具体核对。
- 发现可安装的 fal ChatGPT 插件，提供真实3D资产生成能力；当前未连接。候选 [Tripo H3.1 多视图](https://fal.ai/models/tripo3d/h3.1/multiview-to-3d) 和 [Hunyuan 3D v3.6](https://fal.ai/models/hunyuan-3d/v3.6/image-to-3d) 的公开接口支持生成 GLB；具体插件中可调用模型、参数、成本、输入输出许可、[数据保留](https://fal.ai/docs/documentation/model-apis/media-expiration) 必须连接后核查，不能凭公开 API 文档假定插件支持。Figma Weave 查询返回账户尚未关联，不能直接执行。
- 实际建立 [GLB 入库结构检查脚本](../../tools/inspect-3d-asset.mjs)，用当前基础道袍 GLB（不是运行时最终精修模型）读取、解析，结果 1040852 bytes / 24 meshes / 43888 triangles / 0 images；截断文件拒绝检查通过。该脚本检查容器头、资源引用及材质、UV、法线统计，不是完整 Khronos validator，也不验证碰撞、真实视觉或许可。

## 推荐试验顺序

1. 用户连接 fal，确认具体模型支持三视图、GLB/PBR以及费用与授权，获得明确同意后用三原图进行一次 Tripo 多视图试验，避免同时跑大量付费模型。若费用或权限不可接受，不提交；优先检查可免费使用并允许导出的方案。
2. 对实际候选做 GLB 入库检查及同角度真实渲染，必要时再对比 Hunyuan 多视图；绝不将宣传样图作为输出。候选存在融合袖片、贴图烘焙光影、看不到内摆、手部畸形等缺陷时，先修复或拒收。历史及许可独立审校。
3. A-G01 通过后向 Agent 21 交接；G-01 通过后才批量复用管线至 M02/M03。最终三套验收前不生成 M04/M05 新图。

## 状态

D.1-A 已完成环境与候选初步核查、冻结输入校验和基础 GLB 检查；连接后模型契约、许可/预算待核。D.1-B 阻塞：无已连接三维生成服务、无本地可用GPU；未调用生成接口、未上传原图至第三方、未产生费用、未生成新 GLB。A-G01/G-01 均未通过。不修改官网运行文件、不预登记空资产。
