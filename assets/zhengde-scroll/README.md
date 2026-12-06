# 正德天工 · 从应州到四海｜核心数字文化资产

2026-12-06 主理人明确要求纳入核心资产。归属番外·衣礼长明（extra / FICTION），为平行世界艺术演绎，非史实图证或新增正典。资产登记 OH-ILL-011（核心美术组）、OH-DEMO-002（互动数字画卷）；核心资产是管理优先级，不代替最终审校及授权。

## 私有 Drive 主维护位置

OpenHuaxia · 华夏衣礼 / 正德天工 · 数字画卷。依 ASSETS.md 不在公开仓库披露私人链接，原件不移动、不覆盖；通过有权限的 Drive 目录及文件名定位。2026-12-06 回读确认 37 份文件：11 张美术源图、8 张渲染/验收图、6 个 HTML、6 个工程 ZIP、5 个 JSON 索引、1 份核心资产总索引 ZT-CORE-ASSET-CATALOG.md。

| 专题编号 | 私有 Drive 文件名 | 用途 |
|---|---|---|
| ZT-MASTER-01 | ZT-MASTER-01-原画.png | 不可破坏的视觉母版 |
| ZT-BG-01 | ZT-BG-01-无人物底图.png | AI 补绘背景 |
| ZT-CHAR-01 | ZT-CHAR-01-双主人公.png | 人物细节参考，不能替代母版脸部 |
| ZT-CHAR-02 | ZT-CHAR-02-皇上挥手前臂源图.png | AI 生成局部动作源图 |
| ZT-SCENE-01 | ZT-SCENE-01-水车工坊.png | 工坊与水车 |
| ZT-VEH-01 | ZT-VEH-01-海船.png | 海船 |
| ZT-VEH-02 | ZT-VEH-02-牛车.png | 牛车 |
| ZT-VEH-03 | ZT-VEH-03-机械驮兽.png | 虚构机械驮兽 |
| ZT-NPC-01 | ZT-NPC-01-工坊群像.png | NPC 参考 |
| ZT-ENV-01 | ZT-ENV-01-松梅雪景.png | 前景 |
| ZT-TITLE-01 | ZT-TITLE-01-金色书法.png | 标题 |

## 版本与继承

| 版本 | 主题 |
|---|---|
| V0.1 | 美术资产拆解及静态画卷（历史基线） |
| V0.2 | 环境动态 |
| V0.3 | 天工器物精修（水车效果获主理人认可） |
| V0.4 | 地面生命力 |
| V0.5 | 市井百工 |
| V0.6 | 主人公原图保护、衣袍微动与挥手 |

V0.1–V0.6 均有 ZT-DEMO-V0.x.html 与 ZT-ENGINE-V0.x.zip；V0.2–V0.6 另有 ZT-ASSET-INDEX-V0.x.json。当前研发基线 V0.6；另有 ZT-PREVIEW-V0.3/0.4/0.5/0.6.png（实际文件分别按版本命名）、ZT-GROUND-PREVIEW-V0.4.png、ZT-NPC-PREVIEW-V0.5.png、ZT-HERO-WAVE-PREVIEW-V0.6.png、ZT-HERO-STATIC-PREVIEW-V0.6.png。运行素材、绑定数据及版本源码在对应工程 ZIP 中；本次目录核验不代表重新执行浏览器测试。

## 保护与发布规则

- 主人公脸部、五官、冠帽、龙纹、玉带保持原画；禁止整体缩放、切除脸部或以 AI 重绘脸部替代原画。衣服局部飘动、皇上挥手为许可的动作方向；须验收袖口衔接及遮挡。
- 保留获认可的 V0.3 水车效果；后续版本回归测试不得退化。
- 原画、源图、衍生运行素材、预览及工程版本分开识别；保留旧版本。AI 生成或补绘须标识，来源与授权尚待核验的素材不得默认对外授权。
- 版本当前为 draft；未确认移动端、最终视觉及授权审校。V0.7 待全局融合精修；官网接入按 E.3 独立展品路线另行审定。此次仅登记，不改官网、不发布、不改正德天工正典。

## V0.6 官网接入 / V0.7 研发候选 · 2026-12-06

主理人认可 V0.6 并授权合入；[PR #2](https://github.com/lovejiaowu-hue/OpenHuaxia/pull/2) 已合并（c2db34df03e41838645ce04e7975fdcd9cab3ab7），Pages 构建与部署运行 47655899567 已成功。官网独立入口 [正德天工](https://lovejiaowu-hue.github.io/OpenHuaxia/demos/zhengde-scroll/index.html)。原 HTML 15017711 bytes 按 17 个分片无损部署，逐个 blob SHA 与本地文件一致；浏览器加载器按 SHA-256 验证重组，官网入口接入 extra 与 workshop，原首页及衣冠图鉴未改动。仅公开演示运行副本，私有源件和工程包不公开。实际线上动态体验仍待人工验证。

V0.7 候选已完成并归档私有 Drive：ZT-DEMO-V0.7.html、ZT-ENGINE-V0.7.zip、ZT-ASSET-INDEX-V0.7.json、ZT-PREVIEW-V0.7.png、ZT-MOBILE-PREVIEW-V0.7.png。目录回读共42份文件（11张源图、10张预览/验收图、14份HTML/ZIP、6份版本JSON、1份历史总索引）。V0.7 优化海船倒影渐隐、道路景深排序、微量扬尘、挥手周期协调；61份原素材及水车函数不变；Chromium 8时刻脸部RGB差异0，390px视口无横向溢出；实机、长时间视觉及授权待验收。V0.6 为官网已合入的技术预览基线，V0.7 不替换线上版本，保持 draft。
