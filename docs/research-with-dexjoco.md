# Research with DexJoCo

**社区工作核查 · 2026-12-31**

共收录 **87 项**，其中 **67 项**实际使用或扩展了 DexJoCo，包括 51 项评测和 16 项衍生工作。其余 20 项仅引用。合计数涵盖三类，不能当作评测数量。[官网数据](./research-with-dexjoco.json) 包含完整题名、来源、署名、公开日期和证据位置。

## 收录口径

- **评测**（`evaluated`）有公开证据表明作者实际用 DexJoCo 做测试。允许任务子集、消融、综合套件、开源项目实测和独立实验记录。若主要贡献是扩展基准或将它集成到其他框架中，优先归入衍生工作。
- **衍生**（`derived`）有具体的任务或环境改造、流程集成、训练数据复用，或使用了明确源自 DexJoCo 的衍生基准。仅在 DexJoCo-X 上测试的工作注明所用版本。
- **仅引用**（`cited`）可核实文献引用、背景介绍或基准属性对比，尚未找到作者自己运行或改造 DexJoCo 的证据。
- 合并同一工作的多版本、配套代码和数据。未改动的 fork、待办事项和转引其他方法的分数均不作为采用证据。不汇总分数，不要求与官方榜单协议一致，未独立复现实验。
- 按最早能核实该类使用、扩展或引用的公开版本日期倒序排列。多版本 arXiv 记录用 `first_evidence_version` 标明这一版，保留首次投稿日期和所链接版本的日期。条目仍链接到核查实验细节的版本。项目取相关提交或文档日期。公开日期不代表实验实际发生时间。
- 署名取第一作者或集体署名，项目使用公开维护者或仓库所有者。机构取公开版本首页首列的机构，必要时简写至大学或组织名称。编号顺序和首位作者的单位可能不同。集体署名的工作若有机构官方发布且明确认领同一研究，则单独注明团队隶属关系和来源。其余留空，不据邮箱、项目发起者或个人履历猜测。
- 点击工作名可查看原始来源，点击证据列可核对表格、章节、仓库文件或实验记录。英文 `scope` 用于概述评测或衍生工作。

地图还会展示已核实的合作署名机构（见 JSON 的 coAffiliations 字段）。每项工作只计一次，列表仍保留首列机构。详见[补查记录](research-audit-2026-12-31.md)。

## 评测（51 项）

| 日期 | 工作与署名 | 首列机构 | 依据 | 原文证据 |
|---|---|---|---|---|
| 2026-12-29 | [Code-Guided Policy Learning](https://arxiv.org/abs/2612.46251v1)<br>Yaoyutong Shen | The University of Hong Kong | 在全部 11 个 rand-obj 任务上测试代码引导的策略学习，附逐任务结果。 | [v1 · 表 I、VI](https://arxiv.org/html/2612.46251v1) |
| 2026-12-25 | [DexWAR](https://arxiv.org/abs/2612.41909v1)<br>Changhong He | Beihang University | 5 个单臂、3 个双臂任务，含 rand-obj 和 rand-full。二代实验列为未来工作。 | [v1 · §IV-B，表 II](https://arxiv.org/html/2612.41909v1) |
| 2026-12-24 | [Drill](https://yuankjing.github.io/Drill-project-page/)<br>Junqi Jing | COCOMatrix | 项目公布分任务实验，首版代码覆盖 11 个原版任务和 6 个长程变体。 | [项目页实验、首版 README](https://github.com/YuanKJing/Drill-code/tree/59bb90216a810695913ee73faabae1044b80f8d0) |
| 2026-12-23 | [Ego2Dex](https://arxiv.org/abs/2612.39252v1)<br>Qingyu Fan | Fudan University | 11 个任务，分别评测空间随机化、加入动力学变化和加入外观变化的条件。 | [v1 · 表 1、S5](https://arxiv.org/html/2612.39252v1) |
| 2026-12-23 | [What Makes a Good Harness for Robot-Use Agents?](https://arxiv.org/abs/2612.38661v1)<br>Hengyi Liu | University of Washington | 通过 Embodied First Exam 的 Standard 核心集，在 2 个 DexJoCo 任务上比较 Robo-Pi 和 Codex。 | [v1 · 表 9](https://arxiv.org/html/2612.38661v1) |
| 2026-12-22 | [Roll-JEPA](https://arxiv.org/abs/2612.37438v2)<br>Fan Yang | Tianjin University | 6 个单臂任务，随机化物体摆放。论文正文与项目页均有实验依据。 | [v2 · 表 4](https://arxiv.org/html/2612.37438v2) |
| 2026-12-22 | [DexDual](https://arxiv.org/abs/2612.36161v1)<br>Di Wu | Linkerbot EvoLabs | 一代 5 个双臂任务，含物体和完整随机化。§IV-C 的 DexJoCo-X 结果另列。 | [v1 · §IV-B，表 I、III](https://arxiv.org/html/2612.36161v1) |
| 2026-12-22 | [DINO-JEPA](https://github.com/Sound-Zero/DINO-JEPA/blob/main/dexjoco/README.md)<br>Sound-Zero | — | 发布 v1.1 评测代码与实验记录，后续 v6.2 报告列出全部 11 项 rand_full 任务。 | [首版基准记录、v6.2 实验](https://github.com/Sound-Zero/DINO-JEPA/commit/8c9ffac9ee1fd6642b932f1e6a63a07e204f5c85) |
| 2026-12-21 | [DexWLA](https://arxiv.org/abs/2612.35449v2)<br>Sharpa | Sharpa Robotics | 11 个任务，采用一代异步 rand-obj 多任务评测。 | [v2 · §5.3.3，表 1 右侧](https://arxiv.org/html/2612.35449v2) |
| 2026-12-21 | [AfterImage](https://arxiv.org/abs/2612.34384v1)<br>Kai Cheng | Zhejiang University | 在 11 个任务的两种随机化条件下测试位置编码消融，另选 2 个任务训练适配器。 | [v1 · §3.3，表 2、6](https://arxiv.org/html/2612.34384v1) |
| 2026-12-21 | [KRUG](https://arxiv.org/abs/2612.34092v1)<br>Zhijing Cheng | University of Science and Technology of China | 在 11 个任务上评测多任务操作策略，同时测试深度、法线和分割预测。 | [v1 · 表 2、5，图 4](https://arxiv.org/html/2612.34092v1) |
| 2026-12-19 | [EvoDex](https://arxiv.org/abs/2612.32395v1)<br>Jiadong Pan | The Chinese University of Hong Kong | 在 11 个任务上评测自主探索得到的操作方法，包含物体随机化和完整随机化。 | [v1 · §IV-A、IV-B，表 I](https://arxiv.org/html/2612.32395v1) |
| 2026-12-18 | [Skydive](https://junha-l.github.io/post/skydive-dexjoco/)<br>Junha Lee | — | 独立作者通过图形界面测试点击鼠标、敲钉等任务并观察不同视角的效果。 | [正文实验记录](https://junha-l.github.io/post/skydive-dexjoco/) |
| 2026-12-18 | [Factored Q-Chunking](https://arxiv.org/abs/2612.30343v2)<br>Zecheng Zhu | Imperial College London | 主实验汇总 7 个任务。附录列出 11 项，其中 3 项用扩展物体状态观测，不能写成统一协议的全套评测。 | [v2 · 表 6、10](https://arxiv.org/html/2612.30343v2) |
| 2026-12-18 | [DexPrism](https://arxiv.org/abs/2612.29869v1)<br>Zhibo Zhang | Beihang University | 一代全部 11 个任务，含 rand-obj、rand-full 和多任务训练。另有其他基准的实验。 | [v1 · 表 1A，附录 C](https://arxiv.org/html/2612.29869v1) |
| 2026-12-16 | [EffectVLA](https://arxiv.org/abs/2612.25986v1)<br>Menglin Zou | Linkerbot | 分列单臂与双臂任务，涵盖全部 11 项及两种随机化设置，另有双臂建模消融。 | [v1 · 表 4、5、9](https://arxiv.org/html/2612.25986v1) |
| 2026-12-15 | [HWM-0](https://arxiv.org/abs/2612.24933v1)<br>Xinjiang Wang | Horizon Robotics | 11 个任务，随机化物体摆放，另列去掉 iPad 的 10 项汇总。实验章节以 PDF 为准。 | [v1 · PDF 第 17 页表 10、第 48 页](https://arxiv.org/pdf/2612.24933v1#page=17) |
| 2026-12-13 | [AVATAR](https://arxiv.org/abs/2612.20857v1)<br>Xikang Guan | Nanjing University | 用手指关节速度分配推理计算量，同时报告 DexJoCo 任务执行结果。该表未给出任务总数。 | [v1 · 附录表 B.2](https://arxiv.org/html/2612.20857v1) |
| 2026-12-11 | [Thinker-RSI](https://arxiv.org/abs/2612.18668v4)<br>Thinker Team | UBTECH | 3 个单臂、3 个双臂任务，评测智能体复核动作和失败恢复，使用 rand_full。 | [v4 · 表 5、6](https://arxiv.org/html/2612.18668v4) |
| 2026-12-10 | [EgoREACH](https://arxiv.org/abs/2612.17667v1)<br>Jikai Wang | The University of Texas at Dallas | 选取 SpatialDex 使用的 6 个任务，分别测试标准场景和额外干扰物场景。 | [v1 · 表 6、S14](https://arxiv.org/html/2612.17667v1) |
| 2026-12-08 | [HanToken](https://arxiv.org/abs/2612.12561v1)<br>Yanan Zhou | The University of Sydney | 一代的 5 个双臂任务有独立结果。另做的 DexJoCo-X 跨手型实验不重复计入。 | [v1 · 表 I，§V-A](https://arxiv.org/html/2612.12561v1) |
| 2026-12-06 | [TouchWAM](https://arxiv.org/abs/2612.09653v1)<br>Jianyi Zhou | Harbin Institute of Technology, Shenzhen | 主实验在一代 11 个 rand-obj 任务上评测，无触觉输入。另有在一代上增加触觉反馈的实验。 | [v1 · 表 9 及仿真设置](https://arxiv.org/html/2612.09653v1) |
| 2026-12-05 | [KIWI](https://arxiv.org/abs/2612.08995v1)<br>Zeyang Bai | The Hong Kong University of Science and Technology | 11 个任务，联合训练，在 rand-obj 下评测世界模型的自适应调用。 | [v1 · §4.2.2，表 3，附录 C.2](https://arxiv.org/html/2612.08995v1) |
| 2026-12-05 | [TopoDex](https://arxiv.org/abs/2612.08770v2)<br>Mengzhe Wang | Tsinghua University | 11 个任务，既有离线手型预测，也有三轮闭环操作评测。 | [v2 · 补充表 S12、S13](https://arxiv.org/html/2612.08770v2) |
| 2026-12-03 | [WAX](https://arxiv.org/abs/2612.06185v1)<br>Zhihao Sun | Fudan University | 一个策略覆盖 11 个任务。表中另报不含 iPad 的 10 项汇总，仍计作一篇。 | [v1 · 表 2、8](https://arxiv.org/html/2612.06185v1) |
| 2026-12-01 | [SageVLA-D0](https://arxiv.org/abs/2612.02556v2)<br>Yangkun Zhu | Shanghai AI Laboratory | 在 11 个 rand-obj 任务上评测 System 1，报告各任务结果。 | [v2 · §6.3.1，表 5，附录 C.1](https://arxiv.org/html/2612.02556v2) |
| 2026-12-01 | [RRL-AC](https://arxiv.org/abs/2612.01035v1)<br>Minsung Yoon | KAIST | 3 个单臂、3 个双臂任务，用于评测在线残差强化学习。 | [v1 · 图 6 及相邻实验设置](https://arxiv.org/html/2612.01035v1) |
| 2026-12-01 | [DexLaWAM](https://arxiv.org/abs/2612.00916v1)<br>Yuheng Zhao | Elastic Robotics | 5 个双臂任务，包含单任务、多任务和物体位姿估计实验。 | [v1 · 表 2、4、6](https://arxiv.org/html/2612.00916v1) |
| 2026-11-24 | [PyRUA-Dex](https://arxiv.org/abs/2611.33144v2)<br>Feixiang Ruan | Peking University | 11 个任务，在 rand-obj 和 rand-full 下测试由编程智能体生成的策略。 | [v2 · §4.6，表 3、9](https://arxiv.org/html/2611.33144v2) |
| 2026-11-24 | [DexWAC](https://arxiv.org/abs/2611.32654v2)<br>Hongjia Liu | University of California, San Diego | 8 个任务子集，包含策略执行、世界模型预测和逐种子结果。 | [v2 · 表 1、3、12](https://arxiv.org/html/2611.32654v2) |
| 2026-11-23 | [Hi3R-VLA](https://arxiv.org/abs/2611.31535v1)<br>Shizhe Chen | Inria | 同一策略评测 6 个单臂与 4 个双臂任务，未含 Unlock iPad。 | [v1 · 附录 F.3，表 14](https://arxiv.org/html/2611.31535v1) |
| 2026-11-23 | [OVOGO](https://arxiv.org/abs/2611.30477v1)<br>Rongzheng Yang | Institute of Computing Technology, Chinese Academy of Sciences | 在全部 11 个任务上评测多任务策略，比较离线策略优化方法。 | [v1 · 表 1，附录 B](https://arxiv.org/html/2611.30477v1) |
| 2026-11-20 | [CleanRUA](https://agentic-intelligence-lab.org/CleanRUA/)<br>Mingqi Yuan | The University of Hong Kong | 比较多种机器人智能体的执行流程，公开了首轮评测记录和提桶任务示例。 | [第一轮评测记录](https://github.com/Agentic-Intelligence-Lab/CleanRUA/commit/db2ff9f8a8f2b16964dd91398645f4c5a7eda8ea) |
| 2026-11-19 | [AgentRoboCritic](https://arxiv.org/abs/2611.26613v1)<br>Yiyang Du | Carnegie Mellon University | 作者为 DexJoCo 采集了新的交互记录，表 3 列出 11 个回合，分析动作失败，并单列浇花任务的重复尝试。11 指回合数。 | [v1 · 表 3、5、11](https://arxiv.org/html/2611.26613v1) |
| 2026-11-16 | [ScaleVLA](https://arxiv.org/abs/2611.21607v1)<br>Ruixi Yu | Tsinghua University | 每种骨干网络与随机化设置训练一个策略，覆盖全部 5 个双臂任务。 | [v1 · 表 5](https://arxiv.org/html/2611.21607v1) |
| 2026-11-11 | [OpenDexRL](https://github.com/friedrichyuan/OpenDexRL)<br>friedrichyuan | — | 作者在 4 个单臂任务上报告 rand_obj 实验。 | [README · Results](https://github.com/friedrichyuan/OpenDexRL#results) |
| 2026-11-09 | [Embodied First Exam](https://arxiv.org/abs/2611.12177v1)<br>Kangrui Wang | Northwestern University | 整套考试纳入 11 个 DexJoCo 任务。论文的 456 项核心评测中有 2 个 DexJoCo 任务。 | [v1 · 表 2、图 7，附录 A.2](https://arxiv.org/html/2611.12177v1) |
| 2026-11-08 | [DexForesight](https://arxiv.org/abs/2611.11166v2)<br>Zhongxi Chen | Sharpa Robotics | 在 11 个单臂及双臂任务上评测空间预测对操作策略的影响。 | [v2 · §4.1，表 1、4](https://arxiv.org/html/2611.11166v2) |
| 2026-10-25 | [ARPG](https://arxiv.org/abs/2610.34453v1)<br>Yanjinghao Xu | Huazhong University of Science and Technology | 以一代为主要仿真基准，报告全部 11 个任务的结果和动作表示消融。 | [v1 · 表 1、2、9](https://arxiv.org/html/2610.34453v1) |
| 2026-10-21 | [SpatialDex](https://arxiv.org/abs/2610.29716v1)<br>Xingyi He | Cornell University | 主实验用 4 个单臂和 2 个双臂任务。论文另设 3 个 Wuji–Tianji 任务，未计入 DexJoCo。 | [v1 · 表 I、III](https://arxiv.org/html/2610.29716v1) |
| 2026-10-19 | [PaceVLA](https://arxiv.org/abs/2610.25961v2)<br>Hojin Jeon | KAIST | 6 个单臂任务，评测时序动作量化对接触操作和推理效率的影响。 | [v2 · 表 3](https://arxiv.org/html/2610.25961v2) |
| 2026-10-19 | [SteerAct](https://arxiv.org/abs/2610.25632v1)<br>Kaichen Zhou | Massachusetts Institute of Technology | 选取 9 个任务，在 π₀.₅ 和 Fast-WAM 上评测少样本时序引导。 | [v1 · §4.2，表 1](https://arxiv.org/html/2610.25632v1) |
| 2026-10-15 | [RAX](https://arxiv.org/abs/2610.22496v1)<br>Runhan Huang | Harvard University | 在 11 个任务上评测机器人智能体的在线探索，采用 rand-obj。 | [v1 · §5.2.4，表 5](https://arxiv.org/html/2610.22496v1) |
| 2026-10-15 | [Team SenseNova · GPT-6-Astra](https://arxiv.org/abs/2610.22471v3)<br>Team SenseNova | [SenseTime（商汤官方确认）](https://www.sensetime.com/cn/news/gpt-6-astra-sensenova-roborsi-20261019-1513) | 11 个任务，rand-full，比较两种交互预算。采用 5 个固定测试种子。 | [v3 · 表 8，DexJoCo 评测说明](https://arxiv.org/html/2610.22471v3) |
| 2026-10-14 | [Coordi-π](https://arxiv.org/abs/2610.19753v1)<br>Yiming Meng | Shanghai Jiao Tong University | 全部 5 个双臂任务，含两种随机化设置及双手协调性分析。 | [v1 · 表 I、II、III](https://arxiv.org/html/2610.19753v1) |
| 2026-10-09 | [AFCE](https://arxiv.org/abs/2610.13212v2)<br>Min Lin | Sun Yat-sen University | 在 11 个任务上评测动作与效果监督，采用 rand-obj，另有输入消融。 | [v2 · 表 1、3，附录 B](https://arxiv.org/html/2610.13212v2) |
| 2026-10-02 | [PointWAM](https://arxiv.org/abs/2610.02840v1)<br>Chunghyun Park | POSTECH | 主实验用一个策略测 10 个任务，排除 Unlock iPad。另有单任务实验。 | [v1 · 表 1，附录 C.2、D.1](https://arxiv.org/html/2610.02840v1) |
| 2026-09-29 | [Galbot Team · GPT-6 Astra](https://arxiv.org/abs/2609.38537v1)<br>Galbot Team | Galbot | 在双臂 Hanoi 任务中测试根据视觉反馈修正策略动作，包含经验引导的试验。 | [v1 · §4.2，Hanoi](https://arxiv.org/html/2609.38537v1) |
| 2026-09-29 | [DEWO](https://arxiv.org/abs/2609.37398v1)<br>Xiangcheng Zhan | Harbin Institute of Technology | 浇花、折眼镜、敲钉子、提桶和夹钳 5 项任务，比较世界动作模型的优化方法。 | [v1 · §3.1，表 1，附录 A.1](https://arxiv.org/html/2609.37398v1) |
| 2026-09-18 | [ME-Dex 1.0](https://arxiv.org/abs/2609.21449v2)<br>Xuancheng Zhang | Li Auto | 6 个单臂和 5 个双臂任务，多任务策略。作者从仿真传感器补充触觉信号，使用的是一代。 | [v2 · §4.2.2，表 3](https://arxiv.org/html/2609.21449v2) |
| 2026-08-17 | [DECO](https://arxiv.org/abs/2602.05513v4)<br>Xukun Li | XYZ Embodied AI | 11 个任务，分别在 rand-obj 和 rand-full 下评测。这里核对的是 8 月修订版，不能据首发日期推断采用时间。 | [v4 · 附录 C.4，表 25、26](https://arxiv.org/html/2602.05513v4) |

## 衍生（16 项）

| 日期 | 工作与署名 | 首列机构 | 依据 | 原文证据 |
|---|---|---|---|---|
| 2026-12-30 | [OpenLAM](https://primotion-ai.github.io/OpenLAM/OpenLAM.pdf)<br>Zuojin Tang | Primotion | 在衍生基准 DexJoCo-X 上研究 6 项任务和 7 种手型，包含消融实验。 | [第 13、33、35 页](https://primotion-ai.github.io/OpenLAM/OpenLAM.pdf#page=33) |
| 2026-12-28 | [Paidex](https://arxiv.org/abs/2612.44304v1)<br>Primotion Team | Primotion | §3.5.2、表 17–18 使用 DexJoCo-X Training v1，未找到单独在原版上的评测。 | [v1 · §3.5.2，表 17–18](https://arxiv.org/html/2612.44304v1) |
| 2026-12-17 | [HexaShell](https://arxiv.org/abs/2610.23479v4)<br>Hongcheng Gao | HexaFuture | 以 Wuji 手在衍生基准 DexJoCo-X 的 6 个任务上测试。 | [v4 · 附录 B.4](https://arxiv.org/pdf/2610.23479v4#page=27) |
| 2026-12-17 | [XSteer](https://github.com/CoCoMatrix/XSteer)<br>He-Yang Xu | COCOMatrix | 以 v1.1 为基础提供状态快照、11 项训练任务和 8 组共 16 种干预条件。 | [首版 DexJoCo 平台说明](https://github.com/CoCoMatrix/XSteer/blob/0726ea81d2d51fb87bc7b4f08854c9500d62a0ae/platforms/dexjoco/README.md) |
| 2026-12-07 | [DexRUA-Zero](https://arxiv.org/abs/2612.10606v2)<br>Yijie Liao | National University of Singapore | 作者将一代手型改为 XHand，称为 DexJoCo-XHand，在 6 个单臂和 5 个双臂任务上测试。与独立的 DexJoCo-X 基准有别。 | [v2 · 第 V 节，表 I](https://arxiv.org/html/2612.10606v2) |
| 2026-12-03 | [L2D](https://arxiv.org/abs/2612.06259v1)<br>Kehlani Fay | University of California, San Diego | 作者将注明来自 DexJoCo 的 Hammer 敲钉任务用于 Panda 夹爪的形态与控制联合设计，比较改造前后的机器人。未将仅注明场景来源的 USB 任务计入。 | [v1 · 正文实验，附录 A.1、A.5](https://arxiv.org/html/2612.06259v1) |
| 2026-11-28 | [DexWM-Bench](https://arxiv.org/abs/2611.38699v1)<br>Xinyi Chen | Fudan University | 使用一代演示和策略轨迹构建世界模型测试集。另从中间状态出发，在 5 个单臂任务中开环执行解码动作。 | [v1 · §3.1、Execution Success Rate，表 2](https://arxiv.org/html/2611.38699v1) |
| 2026-11-24 | [RLinf](https://rlinf.readthedocs.io/en/latest/rst_source/examples/embodied/dexjoco.html)<br>RLinf | — | RLinf 的环境适配器支持 DexJoCo 全部 11 个单臂和双臂任务。官方教程以 WaterPlant 为例，展示 CNN 和 π₀.₅ 策略的 SFT、PPO 和评测结果。 | [环境集成](https://github.com/RLinf/RLinf/pull/1755) · [实测结果](https://rlinf.readthedocs.io/en/latest/rst_source/examples/embodied/dexjoco.html#visualization-and-results) |
| 2026-11-08 | [uni-robot-agent](https://github.com/Open-RUA/uni-robot-agent/blob/main/docs/dexjoco.md)<br>Open-RUA | — | 为 Pick Bucket 提供 π₀.₅ 控制适配器，仅列通路检查。 | [docs/dexjoco.md](https://github.com/Open-RUA/uni-robot-agent/blob/b9aadb3690702859fa2d9cee32e019f3471ce614/docs/dexjoco.md) |
| 2026-10-19 | [HandsOn](https://arxiv.org/abs/2610.26765v1)<br>Tianwei Luo | Tsinghua University | Core-50 中的敲钉、微波炉、点击鼠标、拍照和浇花共 5 项标为 J，明确改编自一代并在 HandsOn 中评测。仅复用资产的 JA 项不计。 | [v1 · 附录 A.1，表 10、11](https://arxiv.org/html/2610.26765v1) |
| 2026-10-04 | [PhysicalRSI](https://github.com/PhysicalRSI/PhysicalRSI/blob/benchmarks-and-demos/PhysicalRSI_demos/README.md#dexjoco)<br>PhysicalRSI | — | 公开演示为点击鼠标任务提供仿真教师与训练流程。 | [PhysicalRSI_demos · DexJoCo](https://github.com/PhysicalRSI/PhysicalRSI/blob/576deb77ba92adb14da79bcc6e0e629a46333a92/PhysicalRSI_demos/README.md#dexjoco) |
| 2026-10-02 | [DexJoCo-X](https://arxiv.org/abs/2610.03278v2)<br>Xiangwei Jiang | University of Electronic Science and Technology of China | 在一代基础上构建多手型评测环境，测试 7 种手型与 6 个任务的组合。论文报告的是改造后的跨手型实验。 | [v2 · §III-A，表 I](https://arxiv.org/html/2610.03278v2) |
| 2026-09-27 | [Robo Use](https://robouse.ai/docs/suites/)<br>BenchFlow AI | — | 0.1.0 发行包已有 DexJoCo 仿真后端和执行进程，后续 RoboHub 公开任务包。 | [0.1.0 发行包](https://pypi.org/project/robouse/0.1.0/) |
| 2026-09-16 | [DexJoCo in OGBench format](https://github.com/jellyho/dexjoco)<br>jellyho | — | 回放 10 个任务并记录物体状态，转换成适合离线强化学习的 OGBench 格式。 | [数据集说明和仓库 README](https://huggingface.co/datasets/jellyho/dexjoco-ogbench-30hz) |
| 2026-07-30 | [EgoGenesis](https://arxiv.org/abs/2607.28243v1)<br>Zexuan Yan | Shanghai Jiao Tong University | 训练语料中含 DexJoCo 片段，未找到在该基准上评测的证据。 | [v1 · 训练数据组成](https://arxiv.org/html/2607.28243v1) |
| 2026-06-12 | [DexJoCo-CRAFT-Teleop](https://github.com/sadmankiba/DexJoCo-CRAFT-Teleop)<br>sadmankiba | — | 修改手模型的拇指旋转轴及手动控制。 | [hand_models.py](https://github.com/sadmankiba/DexJoCo-CRAFT-Teleop/commit/d456e4a1b1f8c786a259f5b53b4b7dc78ebb79fc) |

## 仅引用（20 项）

| 日期 | 工作与署名 | 首列机构 | 依据 | 原文证据 |
|---|---|---|---|---|
| 2026-12-17 | [GrimoDex](https://arxiv.org/abs/2612.28344v1)<br>Wenhui Huang | Sharpa Robotics | §2.2 相关工作引用，未找到在 DexJoCo 上测试的证据。 | [v1 · §2.2](https://arxiv.org/html/2612.28344v1) |
| 2026-12-16 | [DextraVerse](https://arxiv.org/abs/2612.25982v1)<br>Xiangyu Chen | Nanyang Technological University | 基准比较。 | [v1 · 基准对照](https://arxiv.org/html/2612.25982v1) |
| 2026-12-15 | [Hierarchical Policy Learning for Dexterous Manipulation](https://arxiv.org/abs/2612.24999v2)<br>Yunsong Zhou | Shanghai Artificial Intelligence Laboratory | 综述，转述其他工作的实验。 | [v2 · 文献 223](https://arxiv.org/html/2612.24999v2) |
| 2026-12-14 | [DexMem](https://arxiv.org/abs/2612.21537v1)<br>Haiyang Sun | Zhejiang University | 对比不同基准的记忆需求。 | [v1 · 基准记忆需求对照](https://arxiv.org/html/2612.21537v1) |
| 2026-12-02 | [DexUnison](https://arxiv.org/abs/2612.03165v1)<br>Zhongjin Luo | ACE Robotics | 基准对照与背景。 | [v1 · 表 1](https://arxiv.org/html/2612.03165v1) |
| 2026-11-19 | [Mind2Act World](https://arxiv.org/abs/2611.26444v1)<br>Yuzhi Huang | Tsinghua University | 可确认文献引用，未找到作者实际运行的证据。 | [v1 · 文献 44](https://arxiv.org/html/2611.26444v1) |
| 2026-11-13 | [Envisioning Agentic Robotics](https://arxiv.org/abs/2611.18359v3)<br>Grid Robotics | Grid Robotics | 综述和任务分类。 | [v3 · 任务分类对照](https://arxiv.org/html/2611.18359v3) |
| 2026-11-04 | [Dexterous Robotic Hands in the Foundation-Model Era](https://arxiv.org/abs/2611.06724v1)<br>Ji Pei | Xi’an Jiaotong University | 综述，未见新增评测。 | [v1 · §9.1–9.2，表 16](https://arxiv.org/html/2611.06724v1) |
| 2026-11-02 | [DexArena](https://arxiv.org/abs/2611.02629v2)<br>Haonan Ping | Shanghai Jiao Tong University | 基准对照与相关工作。 | [v2 · 表 1](https://arxiv.org/html/2611.02629v2) |
| 2026-10-18 | [BiDex-100](https://arxiv.org/abs/2610.25459v2)<br>Yong Wang | Zhejiang University | 相关工作及基准对照。 | [v2 · 表 I](https://arxiv.org/html/2610.25459v2) |
| 2026-10-15 | [Spark-0](https://arxiv.org/abs/2610.22342v2)<br>Tianxing Chen | Xspark AI | 相关工作提及仿真基准。 | [v2 · 相关工作，文献 47](https://arxiv.org/html/2610.22342v2) |
| 2026-10-15 | [Evo-DexBench](https://arxiv.org/abs/2610.21180v4)<br>Bing Cheng | Shanghai Jiao Tong University | 相关工作与表 1 对比。 | [v4 · 表 1](https://arxiv.org/html/2610.21180v4) |
| 2026-10-09 | [DexBioLab](https://arxiv.org/abs/2610.13643v4)<br>Xuanye Wu | Shanghai AI Laboratory | 基准能力对照。 | [v4 · 基准对照](https://arxiv.org/html/2610.13643v4) |
| 2026-09-14 | [Bench2Dex](https://arxiv.org/abs/2609.15726v1)<br>Zhenjie Yang | Shanghai Jiao Tong University | 基准属性比较。 | [v1 · 表 1](https://arxiv.org/html/2609.15726v1) |
| 2026-07-09 | [DexVerse](https://arxiv.org/abs/2607.08751v1)<br>Yunchao Yao | University of North Carolina at Chapel Hill | 相关工作、任务和平台比较。 | [v1 · 表 1](https://arxiv.org/html/2607.08751v1) |
| 2026-07-05 | [RoboDojo](https://arxiv.org/abs/2607.04434v3)<br>Tianxing Chen | The University of Hong Kong | 基准对照表。 | [v3 · 基准对照表，MuJoCo](https://arxiv.org/html/2607.04434v3) |
| 2026-06-30 | [Labimus](https://arxiv.org/abs/2606.31037v3)<br>Yuhan Wu | University of Science and Technology of China | 基准比较与背景。 | [v3 · 表 1](https://arxiv.org/html/2606.31037v3) |
| 2026-06-26 | [From False Positives to Failure Topologies](https://zenodo.org/records/20925369)<br>Ee Hern Teo | Tianjin University | 参考文献引用，未找到实际评测证据。 | [v5 · paper_v5.pdf 第 28 页](https://zenodo.org/records/20925369) |
| 2026-06-17 | [Invertible Neural Network Adapter](https://arxiv.org/abs/2606.19194v1)<br>Yu Zhang | — | 引言引用，未见对应评测。 | [v1 · §1，文献 17](https://arxiv.org/html/2606.19194v1) |
| 2026-06-11 | [Mana](https://arxiv.org/abs/2606.13677v1)<br>Zhao-Heng Yin | University of California, Berkeley | §5.2 引用夹钳操作的既有观察，未见作者在 DexJoCo 上测试。 | [v1 · §5.2，文献 40](https://arxiv.org/html/2606.13677v1) |

## 检索与交叉核查

1. 从 [OpenAlex 的 DexJoCo 引用列表](https://api.openalex.org/works?filter=cites:W7161607645&per_page=200) 取得 66 条记录，再按 [DexJoCo 关键词](https://api.openalex.org/works?search=DexJoCo&filter=to_publication_date:2026-12-31&per_page=200) 交叉检索，得到 74 条记录，覆盖上述 66 条。这里的条数是检索快照，接口日后会变化。按 arXiv 编号去重，缺 DOI 的 Code-Guided Policy Learning 另以题名对齐。
2. 另检索 arXiv 全文、OpenReview、项目主页、公开 PDF 与中英文技术报告。组合关键词包括 DexJoCo、DexJoCo2、DexJoCo 2、rand-obj、rand-full、Allegro、Hanoi、Unlock iPad、visuotactile、灵巧手评测。检索摘要只用于发现线索。逐篇回看作者实验，尤其关注补充表、评测场景、基线是否为转引和不同版本的变化。
3. 上述 74 条中，[一代基准原文](https://arxiv.org/abs/2605.16257) 已列在官网 Citation 部分，其余 73 项全部纳入。追加检索 DexJoCo-X、GitHub、Hugging Face、项目文档及独立实验记录，补入 HexaShell、RLinf、OpenDexRL、Skydive 实验记录、uni-robot-agent、PhysicalRSI、jellyho 的数据转换和 CRAFT 遥操作。RLinf 可追溯到 [集成提交](https://github.com/RLinf/RLinf/pull/1755) 和官方结果页。
4. 二代检索中，[DexWAR](https://arxiv.org/html/2612.41909v1) 提到二代的工业仿真任务属于未来计划，其已完成实验见一代表 II。[TouchWAM](https://arxiv.org/html/2612.09653v1) 的触觉扩展和 [ME-Dex 1.0](https://arxiv.org/html/2609.21449v2) 的传感器来自对一代环境的补充。[Open-X-Tactile 数据发布](https://huggingface.co/datasets/DexJoCo/DexJoCo2_OXT) 本身不能证明开展过二代评测。
5. Semantic Scholar 接口限流，未取得第二份完整的引文清单。未被索引的报告、名称写法差异、近期修订和只以图片呈现实验表格的论文仍可能遗漏。结果仅表示截至核查日从公开材料能确认的范围。
