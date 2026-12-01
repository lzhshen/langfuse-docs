---
title: 音乐流媒体 DJ
sidebarTitle: 音乐 DJ
description: 音乐流媒体应用中的一个全新、低风险的 DJ 功能如何几乎立即上线，并借助收听行为不断改进。
---

# 音乐流媒体 DJ

这是一个示例，用来展示 [Langfuse Academy](../index.md) 中的概念。

## 背景

一个音乐流媒体应用以 beta 形式新增了 DJ 功能。DJ 根据用户此前播放过的内容，以及算法认为用户会喜欢的内容，维持一条播放队列。每隔几首歌，它会简短介绍一下接下来的曲目以及为什么选择它们。听众也可以选择与 DJ 互动来引导它：点击麦克风按钮对它说话。

![DJ 功能的界面](../../../public/images/academy/academy-dj-product-screens.png)

有两个特征决定该如何搭建 AI 工程体系：

1. **坏输出的风险很低**。最坏的情况不过是被跳过的歌曲或一句尴尬的 DJ 评论，而且该功能标为 beta。
2. 这是一个新功能，因此**没有可用的历史数据**，团队需要从真实的听众行为中学习。

因此，尽早上线并从一开始就[依据实时反馈迭代](../ai-engineering-loop.md#你不必在第一天就闭合整个循环)是合理的。

## 追踪 DJ

有两种不同的[追踪](../tracing.md#追踪的解剖)，它们共同[构成一个会话](../tracing.md#追踪与会话)：

| 追踪名称            | 详情                                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `plan-next-set`     | 规划下一组曲目并撰写评论，由 DJ 每隔几首歌自行触发，或由一次 DJ 请求触发。<br />**input：** 收听上下文与任何指令<br />**output：** 排队好的后续曲目，以及评论文字 |
| `handle-dj-request` | 处理来自听众的语音请求，由麦克风按钮触发。<br />**input：** 语音片段与当前队列<br />**output：** 一句简短回复，以及它触发的 `plan-next-set` 运行的指令            |

一次收听会话以及近距离查看这两种追踪：

**示例会话**

![会话 listen_7f3e，用户 u_8841](../../../public/images/academy/academy-dj-trace-session.png)

**会话 listen_7f3e，用户 u_8841**

- [Trace] `plan-next-set`（2.8s）
  - 「先从你这周最喜欢的两首开始。」
- [Trace] `plan-next-set`（2.4s）
  - 「保持这个路线，来点舒缓的电子乐。」
- [Trace] `handle-dj-request`（1.6s）
  - 「放点更安静的。」
- [Trace] `plan-next-set`（由 dj-request 触发，1.5s）
  - 「安静下来，来点氛围钢琴。」

![plan-next-set 追踪中的观测](../../../public/images/academy/academy-dj-trace-plan-next-set.png)

**示例 plan-next-set 追踪**

**一条 plan-next-set 追踪中的观测**

- [Trace] `plan-next-set`（session：listen_7f3e，user：u_8841，1.5s）
  - 输入：taste：electronica，downtempo；recent：Tycho "Awake"，Bonobo "Kerala"；instruction：「更安静一些」
  - 输出：已排入 4 首曲目；commentary：「安静下来，来点氛围钢琴。」
  - [Tool] `select-tracks`（0.6s）
    - 输入：taste：electronica，downtempo；recent：Tycho "Awake"，Bonobo "Kerala"；instruction：「更安静一些」
    - 输出：Nils Frahm "Says"，Ólafur Arnalds "Saman"，Max Richter "On the Nature of Daylight"，Joep Beving "Sleeping Lotus"
  - [Gen] `write-commentary`（gpt-4.1-mini，120 tok，$0.0002，0.9s）
    - 输入：选中的 4 首曲目；instruction：「更安静一些」
    - 输出：「安静下来，来点氛围钢琴。」

![handle-dj-request 追踪中的观测](../../../public/images/academy/academy-dj-trace-handle-request.png)

**示例 handle-dj-request 追踪**

**一条 handle-dj-request 追踪中的观测**

- [Trace] `handle-dj-request`（session：listen_7f3e，user：u_8841，1.6s）
  - 输入：语音片段（2s）
  - 输出：reply：「好，安静一些。」；instruction：「更安静一些」
  - [Tool] `transcribe-request`（0.4s）
    - 输入：语音片段（2s）
    - 输出：「放点更安静的。」
  - [Gen] `interpret-request`（gpt-4.1-mini，210 tok，$0.0004，1.2s）
    - 输入：「放点更安静的。」；当前队列
    - 输出：reply：「好，安静一些。」；instruction：「更安静一些」
  - [Event] `trigger-plan-next-set`（@ 1.6s）
    - 输入：instruction：「更安静一些」

## 捕获用户行为

为了从用户身上学习，我们会在相关的追踪上捕获[用户信号](../monitoring/capturing-signals.md)：来自播放器的行为信号、来自语音请求的对话信号，以及应用已经具备的一项显式评分。

**评估器**

- `track_skipped` — 播放器事件，二值加评论，作用于 plan-next-set 追踪
  - 听众在 DJ 选中的曲目开始后不久跳过它
  - 不需要评估器，播放器直接写入评分。它总是落到当时正在播放那一组的 `plan-next-set` 追踪上，注释里记录被跳过的是哪首曲目，因此一组里有几首被跳过就会产生几个评分。注意：跳过是一个弱负面信号。它既反映品味和心情，也同样反映 DJ 本身。
- `track_liked` — 播放器事件，二值，作用于 plan-next-set 追踪
  - 听众喜欢或收藏 DJ 选中的曲目
  - 应用里已经有喜欢按钮，捕获它没有任何额外成本。这是这里唯一的[显式评分](../monitoring/capturing-signals.md#显式评分)：稀有且含义明确，应按每组读取趋势，而不是单独作为目标。
- `dj_replaced` — 播放器事件，二值，作用于会话
  - 听众关掉 DJ 但继续收听
  - 仅仅结束一个会话说明不了什么：听众可能只是到地方了。关掉 DJ 后仍在继续收听，这才让它成为信号：听众选择了音乐而不是 DJ。
- `message_type` — LLM-as-a-judge，分类，作用于 handle-dj-request 追踪
  - 将每条语音请求分类为 `steering`、`correction`、`repeated_instruction`、`positive_reaction` 或 `negative_reaction`
  - `steering` 是该功能的正常用法，不计入失败统计。`correction` 表示 DJ 的上一步动作偏离了预期。`repeated_instruction` 表示 DJ 没能遵循它已经收到的指令：这是合规失败而非品味偏差，它[要求另一种修复方式](../evaluate/choosing-what-to-evaluate.md#让每个指标都绑定一个决策)。它也是这里唯一需要 LLM 成本运行的信号，而语音请求只占流量的一小部分，因此[评估器预算](../evaluate/choosing-what-to-evaluate.md#留意预算)保持在较低水平。`correction` 和 `repeated_instruction` 是值得[逐条打开查看](../monitoring/capturing-signals.md#如何解读信号)的负面情况。

在使用这些信号时会考虑其固有的偏差：DJ 只能从它播放的曲目上获得信号，因此它从未尝试过的音乐类型会一直保持[未标注](../monitoring/capturing-signals.md#谁在标注并不是随机的)。另外，beta 听众和一天中的时段会独立于 DJ 质量影响跳过率：通勤时段的播放与专注时段并不相同。

原则上，团队只靠这些就已经可以迭代了。追踪与[监控](../monitoring.md#不同的监控实践)本身构成了一个小循环。一开始，这大概就足以让团队快速改进 DJ 功能。

**AI 工程循环**

- **追踪** — 每一组曲目和每一次请求
- **监控** — 跳过、喜欢、dj_replaced、message_type
- **构建数据集** — 尚未开始
- **实验** — 尚未开始
- **评估** — 尚未开始

随着体系逐步成熟，且团队希望进行更有结构的测试，他们可以开始在这些信号之上构建数据集和实验。

## 结构化测试

只有实时信号时，测试一次改动就意味着发布它并观察评分。团队还可以增加两种更有针对性的测试方式：[在数据集上做实验](../experiments.md#实验的用法)，以及针对真实用户的 A/B 测试。

### 在数据集上做实验

在这个用例中，端到端测试在离线状态下非常困难：一次会话是否出色只能从真实的收听行为中体现，而且品味因人而异，因此没有对所有人都成立的预期输出。像 `select-tracks` 这样的[单个步骤](../datasets.md#什么样的数据集算好)可以测试，其预期描述的是这一组曲目的方向，而不是精确的曲目：

**数据集：selection-directions**

收听上下文，配上对下一组曲目的好方向与坏方向。只测试 select-tracks 这一步。

| 输入                                                                                          | 预期输出                                                                   |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| taste：indie folk；recent：Big Thief 'Vampire Empire'，Fleet Foxes 'Mykonos'；instruction：无 | 好方向：相邻的 indie folk、soft rock。坏方向：高能量 EDM、hip hop。        |
| taste：electronica、house；recent：一组欢快的 house；instruction：'something calmer'          | 好方向：downtempo、ambient electronica。坏方向：更欢快的 house、忽略指令。 |

**评估器**

- `direction_match` — LLM-as-a-judge，二值，按数据集条目
  - 选中的这一组是否朝某个好方向走，并避开了坏方向？
  - 这是一个[基于参考答案](../evaluate.md#有参考与无参考评估器)的评估器：预期输出为它提供了用于打分的方向。它只作用于 `select-tracks` 这一步，而不是整个 DJ，因此一次运行成本很低，失败会直接指向选择环节。

### 针对真实用户的 A/B 测试

有些改动很难离线打分，比如评论的语气。由于风险很低，团队可以先在一小部分听众上发布新版本，再比较各组之间的信号评分，比如跳过率和 `message_type` 分布。仅看跳过率是个有风险的目标：一个被优化为永不被跳过的 DJ 会学会反复播放保险的最爱曲目。要把它与更贴近[产品目的](../monitoring/capturing-signals.md#应该针对哪个信号做优化)的信号搭配，比如每次会话的收听时长，或 DJ 保持开启的频率。如果新版本表现更好，就可以推给所有人。

完成这些之后，完整的循环就运转起来了：

**AI 工程循环**

- **追踪** — 每一组曲目和每一次请求
- **监控** — 跳过、喜欢、dj_replaced、message_type、A/B 对比
- **构建数据集** — 来自我们在监控生产环境时看到的内容
- **实验** — 选择算法、DJ 提示词……
- **评估** — 按预期为各步骤的输出打分

## 结论

这是一个低风险、且没有历史数据可供学习的示例。在这种情况中，你能做的最好的事就是尽快把追踪接进来，并开始监控它们。其余的一切，数据集、实验、A/B 测试，都可以随时间推移逐步建立在其之上。

查看[其他示例](../examples.md)或 [academy](../index.md) 了解更多。
