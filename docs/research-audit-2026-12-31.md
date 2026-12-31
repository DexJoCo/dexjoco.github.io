# DexJoCo 社区采用补查 · 2026-12-31

本次将[官网目录](research-with-dexjoco.md)与机构地图、作者单位、论文正文和公开项目分开核对。目录统计工作数，地图展示经筛选的机构。一个项目的论文、代码、模型和后续版本按一项处理。下文记录补查时的公开证据，不列成功率，未独立复现实验。

## 补查后更新

在下述 81 项快照的基础上，已补录 Drill、CleanRUA、DINO-JEPA 三项评测和 OpenLAM、XSteer、Robo Use 三项扩展。共 87 项，其中 67 项采用，地图选取 60 家机构。具体版本和首份证据见[更新后的目录](research-with-dexjoco.md)。CleanRUA 发布了独立的多种智能体评测记录。XSteer 发布了独立的策略干预基准，与 Drill 的智能体方法分别统计。Robo Use 以包含仿真后端的 0.1.0 发行包为准。以下保留补录前的检查记录。

## 商汤的归属已修正

- [Has GPT-6-Astra Achieved Embodied Intelligence?，表 8](https://arxiv.org/html/2610.22471v3#S9.T8) 和 §9.6 报告一代 DexJoCo 的全部 11 个任务，6 个单臂、5 个双臂。实验采用 rand_full，每项 5 个固定种子，对照两种交互预算。归入 Evaluations。
- 原条目按 Team SenseNova 等集体署名收录，机构字段为空。[商汤官方发布](https://www.sensetime.com/cn/news/gpt-6-astra-sensenova-roborsi-20261019-1513)直接关联这篇论文。[SenseNova-RoboRSI 使用说明](https://github.com/OpenSenseNova/SenseNova-RoboRSI/blob/main/benchmarks/dexjoco/README.md)也列出了任务与运行流程。官网保留原署名，另标团队所属机构 SenseTime，并支持中文名和项目别名搜索。
- 修正商汤后、合作署名扩充前，两处地图有 41 家机构，其中 8 家产业界。目录仍为 48 项评测、13 项扩展和 20 项仅引用。下列新线索未并入这个快照。

## 已收录的 61 项评测或扩展如何对应地图

按目录首列机构或有官方出处的团队归属核对，51 项可关联到地图中的机构，另有 3 项机构明确但未入选，7 项保留个人或项目署名。共同作者单位另见下一节。

| 未入选的机构 | 工作 | 公开证据 |
| --- | --- | --- |
| Elastic Robotics | [DexLaWAM](https://arxiv.org/html/2612.00916v1) | 表 2、4、6。5 个双臂任务，包含单任务、多任务和物体位姿估计实验。 |
| HexaFuture | [HexaShell](https://arxiv.org/pdf/2610.23479v4#page=27) | 附录 B.4。以 Wuji 手在衍生基准 DexJoCo-X 的 6 个任务上测试。 |
| Primotion | [Paidex](https://arxiv.org/html/2612.44304v1) | §3.5.2、表 17–18 使用 DexJoCo-X Training v1，未找到单独在原版上的评测。 |

这三家此前未展示属于地图选编取舍。若展示范围改成全部有明确归属的采用团队，三家都符合条件。若只列原版评测，应区分后两项对 DexJoCo-X 的使用。

- [Skydive](https://junha-l.github.io/post/skydive-dexjoco/) · 独立作者通过图形界面测试点击鼠标、敲钉等任务并观察不同视角的效果。
- [RLinf](https://github.com/RLinf/RLinf/pull/1755) · RLinf 的环境适配器支持 DexJoCo 全部 11 个单臂和双臂任务。官方教程以 WaterPlant 为例，展示 CNN 和 π₀.₅ 策略的 SFT、PPO 和评测结果。
- [OpenDexRL](https://github.com/friedrichyuan/OpenDexRL#results) · 作者在 4 个单臂任务上报告 rand_obj 实验。
- [uni-robot-agent](https://github.com/Open-RUA/uni-robot-agent/blob/b9aadb3690702859fa2d9cee32e019f3471ce614/docs/dexjoco.md) · 为 Pick Bucket 提供 π₀.₅ 控制适配器，仅列通路检查。
- [PhysicalRSI](https://github.com/PhysicalRSI/PhysicalRSI/blob/576deb77ba92adb14da79bcc6e0e629a46333a92/PhysicalRSI_demos/README.md#dexjoco) · 公开演示为点击鼠标任务提供仿真教师与训练流程。
- [DexJoCo in OGBench format](https://huggingface.co/datasets/jellyho/dexjoco-ogbench-30hz) · 回放 10 个任务并记录物体状态，转换成适合离线强化学习的 OGBench 格式。
- [DexJoCo-CRAFT-Teleop](https://github.com/sadmankiba/DexJoCo-CRAFT-Teleop/commit/d456e4a1b1f8c786a259f5b53b4b7dc78ebb79fc) · 修改手模型的拇指旋转轴及手动控制。

[RLinf 的集成 PR](https://github.com/RLinf/RLinf/pull/1755)可确认项目支持。项目发起单位和具体适配者的署名应分开核对。[PhysicalRSI 的研究介绍](https://mmlab.hk/research/PhysicalRSI.html)可说明研究合作背景，具体演示仍按其发布页面署名。

## 共同署名里出现的企业与研究团队

每行的机构名来自论文署名，实验说明指论文整体。不能仅据合作署名认定某家企业独立运行评测、采用全部任务或为 DexJoCo 背书。机构按论文用名保留，未按母公司合并。下表是值得关注的补充，并非所有作者单位的完整名录。

| 共同署名机构 | 论文 | 目录首列机构 | 实验位置 | 工作如何使用 DexJoCo |
| --- | --- | --- | --- | --- |
| NVIDIA | [RAX](https://arxiv.org/html/2610.22496v1) | Harvard University | §5.2.4，表 5 | 在 11 个任务上评测机器人智能体的在线探索，采用 rand-obj。 |
| NVIDIA | [PyRUA-Dex](https://arxiv.org/html/2611.33144v2) | Peking University | §4.6，表 3、9 | 11 个任务，在 rand-obj 和 rand-full 下测试由编程智能体生成的策略。 |
| NVIDIA、DeepReach AI | [EgoREACH](https://arxiv.org/html/2612.17667v1) | The University of Texas at Dallas | 表 6、S14 | 选取 SpatialDex 使用的 6 个任务，分别测试标准场景和额外干扰物场景。 |
| JD Explore Academy、TsingTec | [TopoDex](https://arxiv.org/html/2612.08770v2) | Tsinghua University | 补充表 S12、S13 | 11 个任务，既有离线手型预测，也有三轮闭环操作评测。 |
| Bosch Research North America、Bosch Center for Artificial Intelligence | [AgentRoboCritic](https://arxiv.org/html/2611.26613v1) | Carnegie Mellon University | 表 3、5、11 | 作者为 DexJoCo 采集了新的交互记录，表 3 列出 11 个回合，分析动作失败，并单列浇花任务的重复尝试。11 指回合数。 |
| Alibaba Group、Tianji KernalMind | [EgoGenesis](https://arxiv.org/html/2607.28243v1) | Shanghai Jiao Tong University | 训练数据组成 | 训练语料中含 DexJoCo 片段，未找到在该基准上评测的证据。 |
| Robbyant | [Ego2Dex](https://arxiv.org/html/2612.39252v1) | Fudan University | 表 1、S5 | 11 个任务，分别评测空间随机化、加入动力学变化和加入外观变化的条件。 |
| PHANES AI | [TouchWAM](https://arxiv.org/html/2612.09653v1) | Harbin Institute of Technology, Shenzhen | 表 9 及仿真设置 | 主实验在一代 11 个 rand-obj 任务上评测，无触觉输入。另有在一代上增加触觉反馈的实验。 |
| RLWRLD | [PaceVLA](https://arxiv.org/html/2610.25961v2) | KAIST | 表 3 | 6 个单臂任务，评测时序动作量化对接触操作和推理效率的影响。 |
| RLWRLD | [RRL-AC](https://arxiv.org/html/2612.01035v1) | KAIST | 图 6 及相邻实验设置 | 3 个单臂、3 个双臂任务，用于评测在线残差强化学习。 |
| RLWRLD | [PointWAM](https://arxiv.org/html/2610.02840v1) | POSTECH | 表 1，附录 C.2、D.1 | 主实验用一个策略测 10 个任务，排除 Unlock iPad。另有单任务实验。 |
| INFIFORCE | [Code-Guided Policy Learning](https://arxiv.org/html/2612.46251v1) | The University of Hong Kong | 表 I、VI | 在全部 11 个 rand-obj 任务上测试代码引导的策略学习，附逐任务结果。 |
| WorldLeap | [Factored Q-Chunking](https://arxiv.org/html/2612.30343v2) | Imperial College London | 表 6、10 | 主实验汇总 7 个任务。附录列出 11 项，其中 3 项用扩展物体状态观测，不能写成统一协议的全套评测。 |
| Yinwang Intelligent Technology | [AFCE](https://arxiv.org/html/2610.13212v2) | Sun Yat-sen University | 表 1、3，附录 B | 在 11 个任务上评测动作与效果监督，采用 rand-obj，另有输入消融。 |
| NatureWill | [HandsOn](https://arxiv.org/html/2610.26765v1) | Tsinghua University | 附录 A.1，表 10、11 | Core-50 中的敲钉、微波炉、点击鼠标、拍照和浇花共 5 项标为 J，明确改编自一代并在 HandsOn 中评测。仅复用资产的 JA 项不计。 |
| RoboScience | [DexRUA-Zero](https://arxiv.org/html/2612.10606v2) | National University of Singapore | 第 V 节，表 I | 作者将一代手型改为 XHand，称为 DexJoCo-XHand，在 6 个单臂和 5 个双臂任务上测试。与独立的 DexJoCo-X 基准有别。 |

学校和研究机构也有同样的情况。UC Berkeley 见 [RAX](https://arxiv.org/html/2610.22496v1) 和 [Embodied First Exam](https://arxiv.org/html/2611.12177v1)，后者还列有 Stanford 和 UNC Chapel Hill。Stanford 和 Princeton 见 [SteerAct](https://arxiv.org/html/2610.25632v1)，University of Chicago 见 [PyRUA-Dex](https://arxiv.org/html/2611.33144v2)，University of Pennsylvania 见 [DexRUA-Zero](https://arxiv.org/html/2612.10606v2)，EPFL 见 [DexWAC](https://arxiv.org/html/2611.32654v2)，BAAI 和慕尼黑工业大学见 [DECO](https://arxiv.org/html/2602.05513v4)，CNRS 和 ENS 见 [Hi3R-VLA](https://arxiv.org/html/2611.31535v1)。仅看第一机构会低估合作覆盖面。

## 原目录未单列的报告与项目（已补录）

下列为可追溯到作者或维护者的资料。优先核对独立贡献、与现有条目的关系、首次公开使用的版本日期。项目页面可更新，当前 README 不一定代表首次发布时的状态。

| 工作 | 能确认的使用 | 建议处理 |
| --- | --- | --- |
| [OpenLAM 技术报告](https://primotion-ai.github.io/OpenLAM/OpenLAM.pdf#page=33) · [代码](https://github.com/primotion-ai/OpenLAM) | Primotion 的报告日期为 2026-12-30。第 13、33、35 页涉及 DexJoCo-X 的 6 项任务和 7 种手型，含消融实验。 | 按独立报告优先补录 Extensions。与同团队的 Paidex 区分。 |
| [Drill 项目页](https://yuankjing.github.io/Drill-project-page/) · [代码](https://github.com/YuanKJing/Drill-code) | 项目页有分任务实验。代码含 dexjoco11 和 dexjoco_long，分别覆盖原版 11 项任务及 6 个长程变体。 | 优先补录 Evaluations，注明也有扩展。按一项项目计。 |
| [CleanRUA 项目页](https://agentic-intelligence-lab.org/CleanRUA/) · [代码](https://github.com/Agentic-Intelligence-Lab/CleanRUA) | 香港大学、INFIFORCE。公开提桶任务执行示例和 DexJoCo 实现。 | 能确认实际运行。与同团队 Code-Guided Policy Learning 核对是否属于同一成果，不推断全套评测。 |
| [XSteer](https://github.com/CoCoMatrix/XSteer/blob/main/platforms/dexjoco/README.md) | 公开 v1.1 适配、11 项任务、1,100 条演示和分条件实验流程。 | 有扩展证据。核对与 Drill 的实验及项目关系，避免将共用平台重复计数。 |
| [DINO-JEPA](https://github.com/Sound-Zero/DINO-JEPA/blob/main/dexjoco/README.md) | 仓库有 v1.1 的 rand_full 实验记录，覆盖 11 项任务。 | 以社区评测项目核对，保留仓库署名。 |
| [Robo Use 套件](https://robouse.ai/docs/suites/) · [RoboHub](https://github.com/benchflow-ai/robohub) | 可定位到 brave-eai/dexjoco@0.3 环境包。 | 适配证据，候选 Extensions。套件内部的条目数不等于官方任务数。 |

## 社区复现与工程适配

以下项目能作为社区使用线索。复现与原作、同一项目的多个仓库、模型权重与对应论文需去重。仓库账号不自动映射到大学或公司。

| 来源 | 查到的内容与边界 |
| --- | --- |
| [Dex-3P](https://github.com/imakiyui/Dex-3P) | 3 个单臂任务的 rand-obj 结果。 |
| [dexjoco-programmatic-policies](https://github.com/Mason91909/dexjoco-programmatic-policies) | 11 个任务的程序化策略与结果记录。 |
| [astra-policy-dexjoco](https://github.com/YichengDraw/astra-policy-dexjoco) | 3 个任务、2 种随机化、3 个种子，报告 900 回合。 |
| [cap-agent-efficiency](https://github.com/mao455/cap-agent-efficiency) | 5 个任务，仓库附 Astra 试验报告。 |
| [FastWAM-infer-in-DexJoco](https://github.com/MichaelGaoZT/FastWAM-infer-in-DexJoco) | 第 6、7 节有评测记录和回放，标注为第三方运行。 |
| [RaX-reproduction](https://github.com/TheShiningVampire/RaX-reproduction) | 双臂汉诺塔复现。与 RAX 原作区分。 |
| [dex-teleop](https://github.com/shy020501/dex-teleop) | 多任务遥操作、录制和回放。 |
| [SkyDive-RUA-DexJoCo](https://github.com/Liang-ZX/SkyDive-RUA-DexJoCo) · [Embodied-RUA-Skydive](https://github.com/FBddcz/Embodied-RUA-Skydive) | 键盘交互、撤销、轨迹保存或浏览器控制。和已收录 Skydive 分辨来源，部分轨迹不能证明任务完成。 |
| [DexJoCo-UVT](https://github.com/kumikosoli/DexJoCo-UVT) · [dexjoco-tactile-eval](https://github.com/kumikosoli/dexjoco-tactile-eval) | 增加接触力观测并构建触觉评测。先按同一作者的关联工作处理。 |
| [Dexjuco_cr3_crafthand](https://github.com/fslee2/Dexjuco_cr3_crafthand) | CR3 与 CRAFT Hand 适配。对照现有 DexJoCo-CRAFT-Teleop 查重。 |
| [LifeDex](https://github.com/friedrichyuan/LifeDex) | 持续学习、回放和多阶段评测。和 OpenDexRL 核对独立性。 |
| [Ego2sim-pi05](https://github.com/Scaramcci/Ego2sim-pi05) | 两个任务的演示预处理和小模型测试。没有据此认定完成正式训练。 |
| [dexjoco-agent-policy](https://github.com/ryan-seungyong-lee/dexjoco-agent-policy) · [DexJoCo_ReCap](https://github.com/ZJ4433MR/DexJoCo_ReCap) | 分别有智能体沙箱和后训练流程。 |
| [physwam_dexjoco](https://github.com/KaiyueChen24/physwam_dexjoco) · [dexmani_policy](https://github.com/haoyangzhanglab/dexmani_policy) | 分别提供模型适配和回放、点云导出工具。 |
| [evorl](https://github.com/Starsshine21/evorl) | 点击鼠标任务复现。 |

仅有模型名、致谢、硬件名称或第三方复现不足以确定原团队采用。例如 [CSI-Dex 权重](https://huggingface.co/CSI-Dex/pi05-dexjoco-x-single3task-7hand-a7-15k)需关联原始工作，[Radeon 上的示例](https://github.com/Ethan-Chen-plus/radeon-physical-ai-evidence-suite)和 [GR00T 复现](https://github.com/jiduster/GR00T-N1.7)不能据此分别归给 AMD 和 NVIDIA。[DexMem 的对照表](https://arxiv.org/html/2612.21537v1)只凭基准属性比较也不升级为采用。

## 检索范围与限制

- 以 61 项采用记录为起点，核对其中 54 篇 arXiv 工作的公开正文和作者单位，另查项目文档、团队发布、中文报道和仅引用条目的实验线索。未发现足以将 20 项仅引用记录升级为采用的新增证据。
- [arXiv 元数据检索](https://export.arxiv.org/api/query?search_query=all%3Adexjoco&max_results=100)返回 32 项，含原作和已收录记录。题名或摘要未写 DexJoCo 的工作可能只在附录、图表、代码或项目页中出现。
- [GitHub README 检索](https://github.com/search?q=DexJoCo+in%3Areadme&type=repositories)命中 149 个仓库，另查名称、描述、提交和 DexJoCo-X、DexJoCo2 等变体。取得 111 份 README 做筛查。几类查询有交集，命中数不代表采用数。
- 同时检查 [Hugging Face 数据集](https://huggingface.co/datasets?search=dexjoco)、模型和 Spaces。OpenAlex 和 Semantic Scholar 请求遇到限流，未完成独立的全量反向引文核对。上述范围有可能漏掉未索引、只在图片中提及和尚未公开的工作。
