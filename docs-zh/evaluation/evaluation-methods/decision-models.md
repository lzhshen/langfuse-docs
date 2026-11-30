---
title: 决策模型评估器
sidebarTitle: 决策模型评估器
description: 使用决策模型对观测提出有类型的问题，并写入结构化的评估评分。
---

# 决策模型评估器

决策模型针对观测回答**有类型的问题**，而不是生成自由文本。每个 Choice、Score 或 Yes / no 问题都会写入一条[评分](https://langfuse.com/docs/evaluation/scores/overview)。

它们的运行成本通常低于 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)，所以当你不需要书面推理时就该用它们。需要推理时请改用 LLM 裁判，需要确定性检查时请改用[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)。

<span id="how-jev-as-a-judge-works" />
<span id="why-use-jev-as-a-judge" />

![带 Score 问题、映射输入和实时测试结果的决策模型评估器](https://langfuse.com/images/docs/evaluation/configure-decision-model-evaluator.png)

## 分步设置

<Steps>

### 创建决策模型评估器

打开 [Evaluators 页面](https://cloud.langfuse.com/project/~/evals)，点击 **New evaluator**。选择 **New decision model evaluator**，然后选择一个连接和模型。如果还没有连接，请在 **Settings → LLM Connections** 下添加。

![模板库中的新决策模型评估器，包含一个 Yes / no 问题](https://langfuse.com/images/docs/evaluation/create-decision-model-evaluator.png)

### 定义问题

每个评估标准添加一个问题。对每个问题，选择类型、编写指令、定义允许的答案，并设置评分名称。一个评估器可以在一次调用中提出多个问题。

| 问题类型     | Langfuse 评分                                   | 示例                                                               |
| ------------ | ----------------------------------------------- | ------------------------------------------------------------------ |
| **Choice**   | 带所选选项的分类评分                            | 「这张工单应该由哪个团队处理？」 → `billing`, `technical`, `sales` |
| **Score**    | 带期望等级的数值评分，`0` 到 `levels - 1`       | 「客户的沮丧程度如何？」 → `0` 平静 … `3` 愤怒                     |
| **Yes / no** | 带 `P(true)` 的数值评分，取值在 `0` 和 `1` 之间 | 「这条消息是否要求退款？」 → `0.93`                                |

让每个问题保持**原子性**：一个问题只做一个判断。如果你在问
「答案是否正确且有礼貌？」，请把它拆成两个。两者会在同一次
调用中运行。

<span id="build-the-state" />

### 映射模型输入

映射模型应当评估的观测数据。如何映射输入取决于提供商，参见[各提供商的指引](#各提供商的指引)。

### 测试评估器

在右侧，筛选出有代表性的样本观测，选中一条并运行评估器。测试面板会为每个问题显示一行，包含其概率分布以及可用时的置信度，同时显示预估成本。用 **Raw output** 查看提供商请求。

### 保存评估器

保存后，你可以：

- 用选择测试样本时使用的筛选条件创建一个[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)，或者把评估器挂到已有规则上，对传入的观测运行。
- 不建规则直接继续。你仍然可以用该评估器做[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)或[提示词实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)。

</Steps>

<span id="use-an-openai-decision-model" />
<span id="add-a-typesafe-connection" />
<span id="connect-openai" />
<span id="connect-google-ai-studio" />
<span id="connect-typesafe-jev" />
<span id="connect-system-one-compatible" />

## 连接提供商

如果还没有连接，请在 **Settings → LLM Connections** 下添加一个 [LLM 连接](https://langfuse.com/docs/administration/llm-connection)。创建评估器时选择该连接和一个决策模型。

### 各提供商的指引

- [如何使用 Google AI Studio 决策模型？](https://langfuse.com/faq/all/decision-model-google-ai-studio)
- [如何使用 OpenAI 决策模型？](https://langfuse.com/faq/all/decision-model-openai)
- [如何使用 System One 兼容的决策模型？](https://langfuse.com/faq/all/decision-model-system-one)
- [如何使用 TypeSafe Jev？](https://langfuse.com/faq/all/decision-model-typesafe-jev)

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 常见问题

### 为什么我的 Yes / no 评分是数字而不是布尔值？

决策模型返回的是陈述为真的概率，而不是硬标签。Langfuse 会把该概率存为 `0` 和 `1` 之间的数值评分，这样你能保留校准信息。在筛选或告警时选一个阈值，例如 `>= 0.7`。如果你需要布尔值，请使用带 `yes` 和 `no` 的 Choice 问题。

### 可以在实验和批量评估中使用决策模型评估器吗？

可以。它们通过规则对传入的观测运行，通过[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)对历史观测运行，也可以在[实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)上运行。把问题所需的实验字段映射到提供商输入中。

### 可以通过 API 创建决策模型评估器吗？

可以。稳定的公开评估器接口接受 `type: "decision_model"`，评估规则可以引用这些评估器。在 API 中，Yes / no 问题使用类型 `boolean`。参见 [Evaluators API 参考](https://api.reference.langfuse.com/#tag/evaluators)。

<span id="debug-executions" />
<span id="scores" />

### 如何调试决策模型运行？

每次运行都会在内部环境 `langfuse-llm-as-a-judge` 中创建一个执行追踪，名称为 `Execute evaluator: <evaluator name>`。内部环境在默认追踪视图中是隐藏的：按 `environment = langfuse-llm-as-a-judge` 筛选，或从评分打开该追踪。

当提供商返回概率和置信度时，它们会存进评分元数据，而不是评分值。

<span id="limits" />

### 有哪些限制？

| 限制项               | 限制/指引                          |
| -------------------- | ---------------------------------- |
| 每个评估器的问题数量 | 1 到 50 个，全部在一次调用中回答。 |
| Choice 选项数量      | 2 到 255 个，取值必须唯一。        |
| 评分等级数量         | 2 到 10 个有序等级。               |

输入和问题会通过所选连接发送。请审阅你的提供商条款，并在需要时使用[脱敏](https://langfuse.com/docs/observability/features/masking)。输入大小限制和拒绝行为取决于提供商，参见[各提供商的指引](#各提供商的指引)。请让输入聚焦于做出该判断所需的数据。

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 相关资源

- [在 Langfuse 中捕捉对话信号](https://langfuse.com/blog/2026-09-23-catching-conversation-signals-in-langfuse)：用 User Conversation Signal 模板为线上生产聊天评分。
- [使用 TypeSafe 的 Jev 做评估](https://langfuse.com/blog/2026-09-18-using-typesafes-jev-for-evals)：Jev 适合什么场景，以及 Jev-as-a-judge 的完整演示。
- [编写好的评估器](https://langfuse.com/academy/evaluate/writing-evaluators)：如何定义站得住脚的评估标准。
- [TypeSafe 文档](https://docs.typesafe.ai/introduction)：问题原语、模型版本和已知限制。

## GitHub 讨论
