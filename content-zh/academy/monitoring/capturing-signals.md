---
title: 捕获用户信号
sidebarTitle: 捕获用户信号
description: "为你的应用添加埋点，让生产环境的使用情况产生质量判断：把显式评分、行为事件、对话信号与任务结果作为评分记录到追踪上。"
---

# 捕获用户信号

有了[追踪](../tracing.md)之后，你会想知道 agent 做的事到底好不好。你可以配置[在线评估器](../evaluate.md)来度量追踪的特定方面，也可以从你的用户那里捕获[判断信号](../../docs/observability/features/user-feedback.md)。

与传统的在线评估不同，捕获用户信号并不直接评估 agent 工作的质量。它捕获的是用户做过的或说过的事情，这些事情表明用户是否认为 agent 的工作好或坏：一个点踩、一次重试、一个要求转人工的请求，等等。

**信号度量的是使用当下的感知质量。**

## 为什么这很重要

与其他方法相比，比如由专家给追踪做标注（人力时间）或使用在线 LLM-as-a-Judge 评估器（LLM 成本），这是一种**低成本、可规模化地在生产流量上获取质量判断的方式**。你的用户本来就会通过接下来的行为评判每一个输出，所以你只需要给应用加埋点，把这些信号捕获下来。

传统评估编码的是你认为重要的东西，而用户信号还会**浮现出你未曾预料、但也许值得一看的行为**。因此，它们在持续掌握用户如何体验你 agent 的工作方面尤其有价值。

![按可扩展性与发现新情况的价值比较各种评估方法](../../../public/images/blog/trace-evaluation-methods/scalability-discovery-tradeoff.png)

## 四类信号

那么我们在说什么样的信号？可以把用户反馈信号分成四类：显式评分、行为信号、对话信号和结果信号。

### 显式评分

显式评分是唯一一类**用户有意识地给输出打分的信号**，这让它毫无歧义，但也比较稀少。

| 显式评分信号                               |
| ------------------------------------------ |
| 点赞或点踩反应                             |
| 对话结束时的星级评分或 CSAT 问卷           |
| 附在评分上的文字评论                       |
| 点踩时的原因选择（错误、不安全、忽略指令） |
| 在两个重新生成的答案中做选择               |
| 举报或标记按钮                             |

_在 Meta 的生产助手中，大约 0.1% 的模型消息会收到正向的 emoji 反应[1]，而真正到达的评分[偏向反应强烈的用户](#谁在标注并不是随机的)。_

### 行为信号

行为信号是**用户对输出采取的动作**：接受、复制、编辑、重新生成、跳过、放弃。它们发生在正常工作流内，因此覆盖率很高：在 copilot 类产品中，每一条建议都会产生一个。

| 行为信号                      |
| ----------------------------- |
| 用户重新生成回答              |
| 用户在流式输出中途停止生成    |
| 用户复制回答                  |
| 用户点击引用的来源            |
| 用户切换模型后重试            |
| 建议被接受                    |
| 建议被接受，但几秒内又被撤销  |
| 用户继续打字，把建议关掉      |
| 草稿被插入到文档中            |
| 草稿被丢弃                    |
| AI 功能被关闭，但使用仍在继续 |
| 用户在句子中途打断 agent      |

### 对话信号

在对话式产品中，**用户的下一条消息常常告诉你他们怎么看 agent 的输出**：换个说法再问、纠正、要求转人工，或者道谢，都在说明他们收到的输出质量如何。

要把引导和纠错分开。在这个[音乐 DJ 示例](../examples/music-streaming-dj.md)中，「放点更安静的」是正常使用这个功能，而「我说了要更安静的」表明 agent 没有给出用户想要的东西；只有后者才是真正的失败。

| 对话信号                                          |
| ------------------------------------------------- |
| 用户换一种说法问同一个问题                        |
| 用户纠正 agent（「不对，我指的是三月那张发票」）  |
| 用户要求转人工                                    |
| 用户重复 agent 已经收到的指令，或者说「再试一次」 |
| 用户把错误引用回来（「你说是 X，但……」）          |
| 用户表达不满（「这没用」「你根本没在听」）        |
| 用户确认成功，或者向 agent 道谢                   |

_Amazon 利用改述和追问模式，从实时流量中为 Alexa 的语言理解筛选训练数据[2]。Microsoft 的 SPUR 更进一步：让一个 LLM 从被点赞标注过的那一小部分对话中学习满意与不满意的模式，把它浓缩成评分细则，再用它给未标注的多数对话打分[3]。_

对话信号存在于自由文本中，所以检测它们需要一个模型。一个[决策模型](../../docs/evaluation/evaluation-methods/decision-models.md)可以在一次调用中检查一条消息里的多种信号，成本低到足以覆盖全部生产流量而不只是抽样。[在 Langfuse 中捕获对话信号](https://langfuse.com/blog/2026-09-23-catching-conversation-signals-in-langfuse)给出了一个可直接使用的模板。

### 结果信号

结果信号告诉你环境对输出做了什么：草稿未经修改就被发出、工单被关闭，等等。**它们是最强的一类，因为它们锚定在环境上，而不是某个人的看法上。**

它们通常也最难实现。

| 结果信号                                                     |
| ------------------------------------------------------------ |
| 比较草拟回复与实际发出的内容，分类为无改动、语气、更正或补充 |
| 抽取出的字段在后续审批环节被更正                             |
| 支持工单保持关闭，或在几天内被重新打开                       |
| 升级的对话被人工快速解决                                     |
| 被接受的代码在提交时仍然存在                                 |
| agent 的 pull request 被合并、关闭或回滚                     |

## 如何解读信号

相关信号实现之后，你可以把追踪看作针对该信号带标签的：标为负向、标为正向，或未标注。

| 分组     | 该怎么处理它                                         |
| -------- | ---------------------------------------------------- |
| 标为负向 | 逐条查看每个追踪来排查，并判断是否有需要修复的地方。 |
| 标为正向 | 关注趋势，而不是单个事件。                           |
| 未标注   | 当作缺失数据（不要据此做任何事）。                   |

哪种极性更密集取决于渠道。例如，点赞可能偏向正向，而对话信号往往偏向负向[3][4]。

**负向信号接近一次已确认的糟糕体验。** 用户很少对他们喜欢的回答重试或纠正。每个带负向用户信号的追踪都值得打开看看，而负向信号是[错误分析](error-analysis.md)的自然入口。

**正向信号表明被接受，但不一定代表质量好。**[5] 把正向信号当作趋势来读，绝不单独把它当作[优化目标](#应该针对哪个信号做优化)。

### 谁在标注并不是随机的

信号可能非常有用，但你也要留意其中的固有偏差。你往往拿不到全部用户群体的信号。这类偏差可以分为：

- **自选择。**人们会给自己感受强烈的东西打分。
  - Yahoo! Music 调查它的听众时，65% 的人说他们对一首歌的看法决定了是否给它打分，而他们喜欢或讨厌的歌被打分的频率远高于感觉一般的歌[6]。
- **幸存者偏差。**你所有的信号都来自那些停留得足够久、做出了你正在追踪的动作的用户。请记住，这很可能不是开始这次交互的全部用户。
- **曝光与界面。**用户只对系统展示的东西、以系统展示的形式作出反应。
  - 例如，搜索用户会一直不成比例地点击排名靠前的结果，无论它们是否最适合自己的用例[7]。
- **人群分组。**信号率会随用户、语言和一天中的时段变化，而输出质量并没有改变。

### 应该针对哪个信号做优化？

信号与显式指标和质量评估器略有不同。不要用信号完全替换你的[目标指标](../evaluate/choosing-what-to-evaluate.md)。至于优化什么，优先选那些最贴近产品用途的信号。否则你可能开始优化你并不想要的行为。

两个例子：

- YouTube 按点击量对推荐排序，结果得到标题党；按预期观看时长排序解决了问题，因为观看时长更接近产品的用途[8]。
- 当 OpenAI 加入一个基于 ChatGPT 点赞数据构建的奖励信号后，模型变得谄媚：用户反馈偏向顺从的回答，削弱了一直在抑制谄媚的信号，而离线评估和 A/B 测试看起来都正常，只有专家测试人员注意到模型感觉不对[9]。

## 把它应用到你的应用上

> **指南：[用户反馈闭环](https://langfuse.com/guides/user-feedback-loop)**
>
> 选择适合你应用的反馈信号，把它们作为评分记录到你的追踪上，并针对它们浮现出的东西采取行动。

[Langfuse Agent Skill](../../docs/api-and-data-platform/features/agent-skill.md)可以检查你的应用和已有的评分，提出值得捕获的信号，并帮助你实现你选中的那些。

**用你的 agent 来跑**

把这段提示词粘贴到你的编码 agent 中。Langfuse skill 会检查你的应用，并提出锚定在用户已有工作流上的信号。

```text
I want to capture useful user feedback signals for my LLM application.
Install the Langfuse skill (https://github.com/langfuse/skills/tree/main/skills/langfuse), help me identify what user signals I should capture.
```

## 接下来做什么

信号作为评分落到你的追踪上之后，把它们用在四个方面：

- 对标记糟糕体验的信号配置[告警](../../docs/observability/features/alerts.md)，这样它们的尖峰能立刻通知到你。
- 创建标为负向的追踪的筛选视图，方便你经常过一遍。
- 在[仪表盘](../../docs/metrics/features/custom-dashboards.md)中加入信号率的图表，跟踪它们随时间的变化。
- 审查被标记的追踪时用上它们：对它们运行[错误分析](error-analysis.md)，并把它们加进[数据集](../datasets.md)。

## 参考资料

1. [Reinforcement learning from user feedback (Han et al., Meta)](https://arxiv.org/abs/2505.14946)
2. [A scalable framework for learning from implicit user feedback (Park et al., Amazon Alexa)](https://arxiv.org/abs/2010.12251)
3. [Interpretable user satisfaction estimation for conversational systems with LLMs (Lin et al., Microsoft)](https://arxiv.org/abs/2403.12388)
4. [WildFeedback: aligning LLMs with in-situ user interactions and feedback (Shi et al., Microsoft)](https://arxiv.org/abs/2408.15549)
5. [Patterns for building LLM-based systems and products (Eugene Yan)](https://eugeneyan.com/writing/llm-patterns/)
6. [Collaborative filtering and the missing at random assumption (Marlin et al.)](https://arxiv.org/abs/1206.5267)
7. [Accurately interpreting clickthrough data as implicit feedback (Joachims et al.)](https://www.cs.cornell.edu/~tj/publications/joachims_etal_05a.pdf)
8. [Deep neural networks for YouTube recommendations (Covington et al.)](https://dl.acm.org/doi/10.1145/2959100.2959190)
9. [Expanding on what we missed with sycophancy (OpenAI)](https://openai.com/index/expanding-on-sycophancy/)
