---
title: 优化 agent 成本
sidebarTitle: 优化 agent 成本
description: 如何以结构化、有效的方式降低运行 agent 的成本，从追踪结构到可调手段，再到监控。
---

# 优化 agent 成本

带 AI 的功能非常强大，但运行成本更高，而且与非 AI 功能不同。你很快就会开始研究如何降低运行成本。本页讲解如何以结构化、有效的方式做到这一点。

## 你准备好开始优化成本了吗？

尽管这很有诱惑力，但大力投入成本优化大概不该是你做的第一件事。系统性地优化 agent 成本有 2 个前提：

- 你对 agent 的输出质量满意
- 你有一组清晰的输出质量判断标准，形式为[离线评估](../evaluate/writing-evaluators.md#离线与在线)

原因在于，你实际上是在削减 agent 的资源与能力，因此需要衡量这样做是否影响输出质量。**这意味着你要从更大、更贵的模型开始**，先看清「好」是什么样。

可以把它想成给草坪浇水：一周浇三次能让草保持翠绿，但一周一次也许就够了。验证的方法是少浇一点，观察绿色（最初的良好状态）是否变化（评估）。如果没变，你就省下了大量的水。

### 如果你从零开始

如果上述 2 个前提尚未满足，先优化质量，同时并行记录成本。观察 agent 并持续改进输出质量一段时间之后，你就能把质量判断标准固化成[明确定义的指标](../evaluate/choosing-what-to-evaluate.md)。这时你便可以把它编码成[评估](../evaluate/writing-evaluators.md)。

你的追踪结构足以做好成本优化吗？参见[附录：为成本优化准备追踪](#附录为成本优化准备追踪)。

### 成本优化流程

我们多次谈到 [AI 工程循环](../ai-engineering-loop.md)。成本优化流程本质上就是应用这个循环，重点放在尝试成本改进并对其运行离线实验。

![成本优化流程](../../../public/images/academy/academy-cost-loop.png)

成本优化循环：

1. 在你的 LLM 调用上[追踪](../tracing.md)成本和 token
2. 按功能[监控](../monitoring.md)成本和 token 随时间的变化
3. 拥有能代表真实世界的[数据集](../datasets.md)
4. 尝试成本改进，并在数据集上运行
5. [评估](../evaluate.md)成本与输出质量

成本降低了而质量仍然良好？部署这项成本改进，然后从第一步重新开始。

你先追踪生产环境 agent 的成本，从而清楚它在真实世界中的表现。优化是这样进行的：尝试不同的改进来降低成本，用有代表性的测试用例模拟新 agent，评估输出质量，再根据结果决定是接受这项改动，还是放弃它。

在这个过程中，关键的是：

- 拥有一整套能代表 agent 在真实世界中会遇到的情况的[场景](../datasets.md)
- 拥有一整套相关的[评估器](../evaluate.md)，它们合起来能衡量你关心的每个输出质量维度

## 降低 agent 成本的手段

完成上述准备之后，就可以开始实验了。如前所述，这个过程就是一个循环：找出一项要尝试的改进，衡量实验运行的成本改进与输出质量，如果成本下降且质量保持，就发布这项改进。下面介绍在寻找改进方向时常见的一些切入点。

### 任务使用的 LLM 模型

这是最明显的一个起点，也很容易测试。试着换成更便宜的模型，并监控输出质量。你可以并行启动多个使用不同模型的实验，并比较输出。

模型的「个性」可能差别很大，尤其在跨提供商时。在决定切换之前，你还应做一些人工检查，去「感受一下」。

**也可以尝试降低投入，而不是更换模型。**[3] agent 也会过度思考，[4]而且推理 token 按输出 token 计费。

![输出质量与模型价格](../../../public/images/academy/academy-cost-price-quality.png)

图：输出质量与模型价格的关系。质量随价格陡升，随后趋于平稳，形成平台期。

- 你从这里开始：平台期右端的一个昂贵模型。
- 你尝试更便宜的模型，直到到达这里：平台期左端，就在质量开始下滑之前。

**训练自己的、更小的专用模型有意义吗？** 也许有。在某些情况下，通用模型可能不够便宜。决定训练专用模型时，务必把收集训练与测试数据的投入、以及训练模型的投入都算进去。

![输出质量与模型价格（含专用模型的目标点）](../../../public/images/academy/academy-cost-specialized-model.png)

图：输出质量与模型价格的关系。质量随价格陡升，随后趋于平稳，形成平台期。

- 你从这里开始：平台期右端的一个昂贵模型。
- 你尝试更便宜的模型，直到到达这里：平台期左端，就在质量开始下滑之前。
- 你能否通过训练一个更小的专用模型到达这里？在平台期左侧很远的位置，达到同样的质量，而这是任何通用模型都达不到的。

### 每个任务的 LLM 调用次数

除了降低单次 LLM 调用的成本，你也可以减少 agent 为达成目标所做的 LLM 调用次数。这通常通过改进 agent 的运行框架来实现：使用更好的命名、主动发送常用信息等。

在起步阶段，这通常是投资回报率很高的改进。很可能有一些「速赢」的改进可以做，这也是显著降低*每个 agent 任务成本*的好办法。

![一个 agent 任务中各次 LLM 调用的成本](../../../public/images/academy/academy-cost-per-step.png)

图：一个 agent 任务中各次 LLM 调用的成本，以及两种降低总成本的方式。

| LLM 调用 | 基线 | 行为相同但便宜 20% 的模型 | 去掉第 2、3 步 |
| -------- | ---- | ------------------------- | -------------- |
| 1        | 5    | 4                         | 5              |
| 2        | 7    | 5.6                       | 已移除         |
| 3        | 10   | 8                         | 已移除         |
| 4        | 15   | 12                        | 15             |
| 5        | 20   | 16                        | 20             |
| 总计     | 57   | 45.6                      | 40             |

### 缓存与裁剪上下文

接下来，你可以着眼于降低输入的成本。可以通过以下方式实现：

1. 缓存输入
2. 裁剪上下文

![缓存与裁剪](../../../public/images/academy/academy-cost-caching-vs-pruning.png)

图：缓存与裁剪的对比，以连续三次 LLM 调用的上下文展示。

- 缓存：每次调用仍然读取完整上下文，但从第二次调用起，共享的前缀以更便宜的缓存 token 提供。只有每次调用的新增部分未命中缓存。
- 裁剪：每次调用的上下文被缩小，因此需要读取的 token 总量更少。

**缓存输入**是应当默认尝试的做法。agent 轨迹中的 LLM 调用总会共享一部分上下文，缓存它「免费」降低成本（不影响 agent 输出质量）。需要注意几点：

- 提示词缓存只在每次调用的开头与前一次调用一致时才有效。因此把静态内容放在最前，动态内容放在最后
- 不要用时间戳或请求 id 作为前缀，否则前缀会让缓存失效
- 如果想使用缓存，不要在会话中途更换工具集或模型

**裁剪上下文**是去掉 agent 很可能不需要的输入 token。以下是一些常见、直接的裁剪做法：

- 默认不要加载所有可用工具的完整定义。等 agent 决定使用某个工具时，再加载它的完整定义（这与减少工具调用次数是一对权衡）
- 如果可以，精简你的系统提示词，因为它会自动影响 agent 的所有调用
- 如果 agent 使用图片，尽量不要在每次 LLM 调用时都以 base64 形式发送

裁剪上下文时要小心：你可能剪掉了 agent 仍然需要的信息。测试这些改进时，密切关注输出质量。

### 上下文压缩

压缩在某种意义上是一种裁剪，在 AI agent 场景中被广泛使用。压缩会概括 agent 上下文中较旧的部分，这些部分可能已不再需要每个细节。

当然，也存在丢失过多上下文的风险，可能影响输出质量。[5]

一些常见做法：

- 只保留最近 N 轮或 N 个 token，丢弃其余部分
- 保留对话，但清空较早步骤中工具结果的内容。Anthropic 在 API 上以 context editing[6] 的形式提供此能力，在其评估中，它在一个 100 轮的任务上减少了 84% 的 token
- 对到目前为止的历史做摘要。编码 agent 自动压缩时就是这么做的
- 保留带固定字段（意图、进展、涉及的文件、下一步）的结构化滚动摘要，而不是自由形式的摘要。Factory 把这类做法称为 anchored summaries[7]
- 把细节移出上下文窗口，放进文件或记忆存储，上下文中只保留引用。这是 MemGPT[8] 背后的思路

### 委派给子 agent

委派给子 agent 可能降低成本，也可能增加成本，取决于具体情况。

![同样的两个任务，分别在不用和用子 agent 的情况下处理](../../../public/images/academy/academy-cost-sub-agents.png)

图：同样的两个任务，分别在不用和用子 agent 的情况下处理。

- 不用子 agent：一个 agent 在每次 LLM 调用中都携带任务 A 与任务 B 不断增长的上下文。
- 用子 agent：主 agent 把任务 A 和任务 B 交给从小上下文起步的子 agent，因此大上下文永远不会被重新读取。

以下情况委派会**降低成本**：

- 被委派的工作很冗长，而 agent 只需要任务摘要就能继续。[9]
  - 典型例子是翻查日志以找到特定内容、运行测试等。你不会希望这些日志和测试输出在之后主 agent 的每次 LLM 调用中都传递一遍。
- 被委派的工作可以由比主 agent 更便宜的模型完成。[10]

以下情况委派会**增加成本**：

- 子 agent 需要与父 agent 相同的上下文：整个执行历史都要被子 agent 重新读取。
- 给子 agent 的摘要丢失了细节，结果父 agent 需要重做这部分工作
- 并行的子 agent 做出相互冲突的决策，父 agent 事后需要协调。[11]

## 也要关注评估成本

评估在这个过程中极其重要，但用评估器运行大量实验也会累积成本。添加新评估器时要留意这一点。[界定指标范围](../evaluate/choosing-what-to-evaluate.md)是 AI 工程非常重要的一环。

## 在生产环境中监控成本

本页大部分内容聚焦于通过实验降低 agent 成本的过程。除此之外，保持良好的成本监控习惯也很重要，这样你才能基于信息对变化做出反应。

以下是一些值得追踪的指标：

| 指标                                     | 原因                                                      |
| ---------------------------------------- | --------------------------------------------------------- |
| 每个任务的成本，按 p50、p95 与最大值     | 平均值会掩盖循环与重试所在的昂贵长尾                      |
| 每个会话的成本及其每轮增长               | 显示历史累积的速度                                        |
| 缓存命中率                               | 显示有多少重复读取你付了全价                              |
| 每个任务的步骤、工具调用与 token         | 显示成本由什么驱动。重要的是按任务而不是按 LLM 调用追踪。 |
| 按功能、用户、模型与提示词版本划分的成本 | 显示应该先从哪里入手                                      |
| 评估支出与生产支出并列                   | 让你的评估成本保持在可控范围                              |

你还可以为成本的突然飙升设置[告警](../../docs/observability/features/alerts.md)。

**即使没人碰过 agent，成本也可能上升。** 一些例子：

- 模型更新改变了分词器，同样的文本现在产生多 30% 的 token
- 某个工具变慢了，agent 需要等待，导致缓存更频繁地失效
- ……

---

## 附录：为成本优化准备追踪

追踪结构与数据对于有依据地推测哪些改动能降低成本且不影响输出质量极其重要。两方面都要检查：

- 追踪的结构
- token 用量与成本上报的完整性，以及正确的粒度

遵循「被追踪的才能被管理」这一原则，你的追踪应当覆盖所有可能影响 agent 成本的因素。

### 追踪结构

追踪可以有很多种组织方式。你应当审视自己的追踪结构，并有意识地做出决定。有几点需要注意：

**你的所有中间调用都被记录为独立的 span 吗？** 如果你的 agent 大量使用工具，这一点尤其重要。agent 成本高的一个原因是上下文窗口膨胀，通常由工具输出导致。[1] 来看看下面两个追踪：

**循环被显示为一次带工具的 LLM 调用**

```
Trace: "Why was I charged twice this month?"          $0.11
└── Generation: support-agent                         in 33,000 / out 410
    ├── Tool: lookup_account
    ├── Tool: get_invoices
    └── Tool: search_help_center
```

**循环被显示为一系列 LLM 调用与工具调用**

```
Trace: "Why was I charged twice this month?"          $0.11
└── Agent: support-agent
    ├── Generation: reason                            in 2,100 / out 60
    ├── Tool: lookup_account
    ├── Generation: reason                            in 2,600 / out 70
    ├── Tool: get_invoices
    ├── Generation: reason                            in 12,500 / out 80
    ├── Tool: search_help_center
    └── Generation: respond                           in 15,800 / out 200
```

从第一个追踪很难看出这次 agent 运行为何昂贵，也很难知道如何改进。它也失实地反映了实际发生的情况：agent 收到用户输入，推理该做什么（LLM 调用），决定调用某些工具，根据工具结果再次推理（LLM 调用），如此继续，直到它认为信息足够并给出回答（LLM 调用）。这就是第二种结构更准确、更有帮助的原因。你可以立刻看到上下文在哪里膨胀并变得昂贵，也能看到为得到结果经历了多少次 LLM 调用，而这本身也是可优化的对象。

**你的工具调用观测是否捕获了完整的工具输出？** 这与上一点相关：一旦你看到 LLM 调用的输入 token 增长，就需要定位是哪个工具造成的。只有追踪展示了工具调用的完整输出，你才能做到这一点。

**重试是否显示为独立的观测？** 如果没有，你就看不到重试花了多少钱，也无法针对它做优化。一般而言，这也是一个值得把指标降到零的对象，因为它同样影响延迟。

**你是否在追踪中添加了相关属性？** 这主要是为了帮助你翻查数据。如果能按功能、主题等细分成本，就更容易确定优先改进哪个方面。更多内容参见[监控成本](#在生产环境中监控成本)。

关于追踪的一般最佳实践，请参见[_一个好的追踪长什么样？_](../../docs/observability/best-practices.md)

### 上报成本与 token 用量

记住三条原则：

1. **始终同时上报 LLM 调用的成本与 token 用量**

   降低单次 LLM 调用的成本时，你可以拉动两个杠杆：减少 token 数量，以及使用每 token 成本更低的模型。这意味着你需要分别看到这两个数字。

1. **每次 LLM 调用，包括中间调用，都应按各自的成本与 token 数字记录**

   agent 常常在循环中多次调用 LLM 以产出给用户的输出。如果你没有在每次 LLM 调用上分别记录成本与 token 数字，就无法看清数字究竟在何时膨胀。

1. **上报这些数字时尽可能细粒度**

   token 并不都等价，价格也不相同。你应当[按具体的 token 类别上报](../../docs/observability/features/token-and-cost-tracking.md#成本追踪的工作原理)，这样才能针对这些类别做调整以降低成本。

   | token 类型 | 定义                               | 每百万 token 示例价格（Claude Sonnet 5.5，2026 年 10 月） |
   | ---------- | ---------------------------------- | --------------------------------------------------------- |
   | 未缓存输入 | 模型首次读取的 token               | $2.00                                                     |
   | 缓存写入   | 写入提供商提示词缓存的 token       | 5 分钟缓存 $2.50，1 小时缓存 $4.00                        |
   | 缓存读取   | 从缓存提供的 token                 | $0.10                                                     |
   | 输出       | 模型生成的 token                   | $10.00                                                    |
   | 推理       | 隐藏的思考 token，不会在文本中返回 | 按输出计费，$10.00                                        |

   _价格来自 Anthropic 的定价页面[2]，且经常变动。这里列出这些数字主要是让你对比例有个概念。_

要在 Langfuse 中完成这项设置，参见 [token 与成本追踪文档](../../docs/observability/features/token-and-cost-tracking.md)。

## 参考文献

1. [How do AI agents spend your money? Analyzing and predicting token consumption in agentic coding tasks (Bai et al.)](https://arxiv.org/abs/2604.22750)
2. [Pricing (Anthropic developer docs)](https://platform.claude.com/docs/en/about-claude/pricing)
3. [Optimizing for cost and intelligence (Anthropic developer docs)](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence)
4. [The danger of overthinking: examining the reasoning-action dilemma in agentic tasks (Cuadron et al.)](https://arxiv.org/abs/2502.08235)
5. [Lost in compaction: evaluating side-constraint loss under context compaction (Wang et al.)](https://arxiv.org/abs/2608.11242)
6. [Context editing (Anthropic developer docs)](https://platform.claude.com/docs/en/docs/build-with-claude/context-editing)
7. [Compressing context (Factory)](https://factory.com/news/compressing-context)
8. [MemGPT: towards LLMs as operating systems (Packer et al., UC Berkeley)](https://arxiv.org/abs/2310.08560)
9. [Effective context engineering for AI agents (Anthropic)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
10. [Making Fable cheaper than Opus (Cognition)](https://cognition.com/blog/making-fable-cheaper-than-opus)
11. [Don't build multi-agents (Yan, Cognition)](https://cognition.com/blog/dont-build-multi-agents)
