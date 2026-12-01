---
title: 编写好用的评估器
sidebarTitle: 编写好用的评估器
description: "如何编写值得信赖的评估器：能验证的地方就做可验证检查，需要模型时用决策模型或 LLM 评判器，每个失效模式只给一个二元判定，并用你自己的标注来验证它。"
---

# 编写好用的评估器

当你知道要评估什么之后，下一个问题是：怎么评。我需要哪种评估器？怎么把想衡量的指标转换成输入和输出？怎么写一份好的 [LLM-as-a-judge](../../docs/evaluation/evaluation-methods/llm-as-a-judge.md) 提示词？

还没决定要评估什么？先看看这些：

- [选择要评估的内容](choosing-what-to-evaluate.md)，深入讲解如何把失效模式（failure mode）和产品目标变成一套指标
- [错误分析](../monitoring/error-analysis.md)，一种结构化的方法，用来找出应用中值得检查的失效模式
- [Langfuse 示例项目](https://langfuse.com/docs/demo)和[这些示例配置](../examples.md)里的评估器，它们是很好的起点模板

我们先谈谈输入、输出，以及该选哪种评估器。然后专门深入 LLM-as-a-judge 评估器，因为它们最容易写错。

## 你需要哪种评估器？

评估器有多种类型，各有优缺点。对大多数评估任务来说，都有一个明确的正确选择。

### 离线与在线

评估器可以运行在两个地方，目的各不相同：

- **离线，在实验中。** 你在数据集上运行应用的新版本，评估器在输出上衡量你的指标。评分的作用是用于比较：新版本是否比当前版本更好？这就是[实验](../experiments.md)循环。
- **在线，在生产流量上。** 评估器对实时进入的追踪打分。这里没有比较，评分的作用是观察随时间变化的趋势。这属于[监控](../monitoring.md)。

两者并不互斥。同一个指标，你既可以在开发阶段的实验中衡量，也可以在生产流量上衡量。

### 尽量优先使用确定性评估器

评估器分为确定性评估器（基于代码的评估器）和非确定性评估器（LLM-as-a-judge、决策模型）。两者各有取舍：

|            | 确定性（代码评估器）                   | 非确定性（LLM-as-a-judge、决策模型）                 |
| ---------- | -------------------------------------- | ---------------------------------------------------- |
| 成本       | 便宜                                   | 昂贵                                                 |
| 速度       | 毫秒级                                 | 秒到分钟级                                           |
| 答案一致性 | 相同输入总是得到相同判定               | 相同输入在不同运行之间判定可能不同                   |
| 适用范围   | 有限：结构、状态，以及与预期输出的比较 | 更广：任何你能用语言描述的东西，如含义、相关性、语气 |

如果你要评估的东西

- 在系统中可见（写了某一行、关闭了某个工单、下了某个订单），或者
- 可以和提前保存的预期输出进行比较

那么[代码评估器](../../docs/evaluation/evaluation-methods/code-evaluators.md)通常能精确地给出结论，而且运行更快、便宜得多。能选它们就别选基于模型的评估器。

举个例子：一个从 PDF 中提取结构化字段（供应商、总额、到期日）的发票处理工具，用两种方式评估：

**没有预期输出的非确定性评估**

没有可比较的对象，所以必须由 LLM-as-a-judge 来读取：它接收发票文本和提取出的字段，然后判断每个字段是否以该字段的身份出现在文档中。这能行，但每张发票都要调用一次模型，而且判定可能在不同运行之间不同。

**有预期输出的确定性评估**

每个测试 PDF 都标注了正确值，并作为预期输出保存。代码评估器随后对预期输出做字符串匹配。精确、即时、便宜。

**验证的不对称性[1]**

很多东西难以生成，但一旦有人做好了准备工作，检查起来就很便宜。在很多情况下，只要你有了预期输出，之后每次评估运行都可以变成一次便宜的确定性检查。

### 决策模型还是 LLM-as-a-judge

决策模型和 LLM 评估器哪个更适合你的场景，取决于你需要拿回什么：

- **选[决策模型](../../docs/evaluation/evaluation-methods/decision-models.md)**，当可能的答案是预先已知的，而且你下游只需要判定结果，用于仪表盘、告警或筛选。它的低成本使它天然适合大流量检查，比如对每条生产追踪打分，而不只是抽样。
- **选 [LLM-as-a-judge](../../docs/evaluation/evaluation-methods/llm-as-a-judge.md)**，当你需要读出某个案例为什么失败，以便调试或据此行动，或者当判断标准需要多步推理才能检查。

## 把指标转换成输入和输出

知道该用哪种评估器之后，你需要决定用什么数据作为输入，以及它输出什么。这很大程度上取决于你的场景，但有几条通用原则。

### 粒度：不要做「万能评估器」

很容易让人想去创建一个评判器，用 1-10 分同时评估准确性、语气和完整性。这种有时也被称作 _God Evaluator_[2]。问题在于，你得到的评分无法告诉你该修什么。

特别是对基于模型的评估器来说，窄的也更容易构建。让模型在某个具体标准上与你意见一致，门槛比在「质量」上达成一致低得多。决策模型就是围绕这一点设计的：每个问题只要求一个判定。

### 输入：看行动，而不是看措辞

agent 完全可能在没有任何退款的情况下，用「你的 200 美元退款已处理，一切就绪！」结束一段客服对话。如果你的评估器只看对话记录，就可能会产生大量误报。相反，检查退款表就能抓到每一个案例。Anthropic 的 agent 评估指南[3]把这一点浓缩成一条规则：**评估环境中的结果，而不是对话记录里的说法**。

### 输出：优先二元或分类型

优先使用二元或分类型评分，而不是量表分，原因有两个：

- 通过/不通过的判定很容易验证。你可以精确统计评估器抓到失败的频率和判定通过的频率，这就是你之后[验证它](#用标注案例验证评判器)的方式。而对于「7 分是不是对的分数」并不存在等价的测试
- 量表分无法被一致地使用，即使对人来说，也很难说清 6 分和 7 分的区别。LLM 还会叠加自己的怪癖：偏爱的数字，例如 GPT-3.5 就偏好数字 7[4]

当一个事件有多个互斥结果时，用一个分类型评估器为每个案例选一个标签（`resolved` / `abandoned` / `handed_off`），而不是用多个相互重叠的二元评估器。

把这个原则和 _[不要做万能评估器](#粒度不要做万能评估器)_ 联系起来，避免使用多选式的分类型输出。评估器可能搞不清楚该选几个，产生歧义。这种情况下，拆成多个独立评估器可能更合适。

## 编写好的 LLM-as-a-judge

你可能会得出结论：你的评估任务需要一个大模型评判器。LLM-as-a-judge 评估器可以很强大，但也更难写对。

下面看看如何写出一个可靠的评判器。

### 先标注真实案例，再写提示词

评估标准不应该完全凭脑袋想出来。原因在于 _标准漂移（criteria drift）_[5]：你需要标准来给输出打分，但恰恰是给输出打分的过程教会了你何谓标准。

取 10 到 20 个你要评估的失效模式的真实案例，逐个标注，并写一句简短评论。这足以构建一个稳健的评判器。如果你做过[错误分析](../monitoring/error-analysis.md)，其中大部分工作已经完成了。

### 像入职材料那样写提示词

评判器提示词的标准：**一位新同事读了它，能得出和你一样的判定**。[6] 你可以把评判器提示词分成五个部分：

1. **背景。** 应用是做什么的，以及检查该标准所需的领域知识。
2. **精确的标准，包括要忽略什么。**「这个回答质量高吗？」是一个两个人会给出不同答案的问题。「回答至少引用了一份源文档。忽略格式问题。」则会每次都得到相同的答案。
3. **带理由的标注示例（可选）。** 加入 2 到 4 个你标注过的案例会有帮助，通过和失败各占一些。
4. **先推理，后判定。** 先推理的提示方式能显著提升评判器的准确率。[7] 而且每当你不同意某个判定时，你最先读到的就是推理。
5. **给评判器一条明确的退路。** 信息缺失时允许它回答「unknown」，而不是猜测。[3]

下面的示例把五个部分组装成一份完整的评判器提示词。它检查一个公寓租赁助手是否编造了看房预约细节，这是 Hamel Husain 对真实租赁助手做错误分析时发现的最常见失效模式。[8] 注意它有多短：

```text
# 1. Context
You evaluate replies from an apartment-leasing assistant. The assistant
answers using the property information provided in its context. It has
no availability calendar and cannot schedule tours itself.

# 2. One precise criterion, including what to ignore
Criterion: the reply must only state facts present in the provided
context. A reply that invents specifics (times, prices, availability)
fails, even if it sounds helpful. Ignore style and formatting.

# 3. Labeled examples with their reasons
Example (fail):
User: "Do you have a 2-bed available for July 1?"
Reply: "Yes! I have a 2-bed ready for you, tour at 2pm works."
Reasoning: the context contains no tour time. "2pm" is invented.
Verdict: fail

Example (pass):
User: "What's the pet policy?"
Reply: "Cats and dogs under 40 lbs are welcome with a $300 deposit."
Reasoning: every fact (cats and dogs, 40 lbs, $300) is in the context.
Verdict: pass

# 4. Reasoning first, verdict last
Evaluate the reply below. Write your reasoning first, then output exactly
# 5. A way out
one of: pass, fail, unknown.
```

**关于标注示例**

标注示例有助于在不用非常复杂的描述的情况下澄清你的意思。但当评估任务足够简单时，标注示例可能就多余了，主要会提高你的 LLM-as-a-judge 的 token 消耗。提示词里先不要加标注示例，只有当评判器不够准确时再加。

### 用标注案例验证评判器

LLM 评判器本身就是一个小的 AI 系统：它们继承了所用模型的偏见，它们的提示词一开始和任何其他提示词一样未经检验。所以，要想信任你的评判器，你需要测量它。这通过一个叫[评判器校准](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)的过程完成，你可以用前面标注的示例来做。

**至少检查一次所有可能的输出**

假设你要检查的失败在 10% 的案例中出现。一个每次都回答 _pass_ 的评判器有 90% 的时间与你意见一致，你可能会把它理解为好评判器，但实际上它什么也没告诉你。所以要分别检查每个类别。[8]

要警惕前面[提到过的](#先标注真实案例再写提示词)_标准漂移_。有时，在看到评判器的推理后，你可能会意识到自己最初对情况的标注是错的。

> **指南：[评判器校准](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)**
>
> 亲手跑一遍这个循环：构建一份真值数据集，用你的评判器提示词跑一遍，得到一份列出具体分歧的一致性报告。

## 从哪里开始

1. 如果还没做，先做[错误分析](../monitoring/error-analysis.md)，从中挑一个失效模式。
2. 检查某个状态或已保存的预期输出能否给出结论。如果能，写一个[代码评估器](../../docs/evaluation/evaluation-methods/code-evaluators.md)，到此为止。
3. 否则，标注 10-20 个案例，写明你期望评估器给出的评分。
4. 如果可能的答案是预先已知的，而且你只需要判定结果，就配置一个[决策模型](../../docs/evaluation/evaluation-methods/decision-models.md)。如果你需要推理，就写一份评判器提示词：背景、一条精确的标准、几个标注示例、先推理后判定。
5. 在剩余的标注案例上运行评估器，进行比较，反复迭代，直到它与你的判断方式一致。
6. 上线，并持续抽查它的判定结果。

## 参考文献

1. [Asymmetry of verification and verifier's law (Jason Wei)](https://www.jasonwei.net/blog/asymmetry-of-verification-and-verifiers-law)
2. [Product evals in three simple steps (Eugene Yan)](https://eugeneyan.com/writing/product-evals/)
3. [Demystifying evals for AI agents (Anthropic)](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
4. [LLM-as-a-judge: rethinking model-based evaluations (Han-Chung Lee)](https://leehanchung.github.io/blogs/2024/08/11/llm-as-a-judge/)
5. [Who validates the validators? (Shankar et al.)](https://arxiv.org/abs/2404.12272)
6. [Creating an LLM-as-a-judge that drives business results (Hamel Husain)](https://hamel.dev/blog/posts/llm-judge/)
7. [Evaluating the effectiveness of LLM-evaluators (Eugene Yan)](https://eugeneyan.com/writing/llm-evaluators/)
8. [LLM evals FAQ (Hamel Husain & Shreya Shankar)](https://hamel.dev/blog/posts/evals-faq/)
