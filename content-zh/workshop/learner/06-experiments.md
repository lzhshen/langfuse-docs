---
title: "06 实验"
description: "一条追踪只告诉你一轮对话的情况。一次实验则告诉你整个数据集上的行为。每次实验运行都做同样的三件事："
---

# 06 实验

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境搭建都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/06-experiments.md)

## 为什么做实验

一条追踪只告诉你*一轮*对话的情况。一次实验则告诉你*整个数据集上*的行为。每次实验运行都做同样的三件事：

1. **从数据集中取出每个条目。**
2. **把条目的输入送进 agent 运行**：用的正是 web 应用所调用的同一个 `runSupportConversation(...)`，所以追踪结构与生产一致。
3. **给实际输出打分**，用一个或多个评估器，依据可以是期望输出，也可以是无参照的质量标准。

补充材料：

- 文档：[通过 SDK 做实验](../../docs/evaluation/experiments/experiments-via-sdk.md)
- Academy：[实验](https://langfuse.com/academy/experiments) 与 [评估](https://langfuse.com/academy/evaluate)

## 目标

读完本章后：

1. 你可以按需让 agent 跑完整个数据集。
2. 每个条目都会得到一个 **`behavior_match`** 评分（决策模型 + 确定性比对）和一个 **`correctness`** 评分（LLM-as-a-Judge 回归检查），两者都来自 `runExperiment` 的回调。
3. 两个评分加上逐项追踪都能在 Langfuse 中看到，可以直接与后续运行对比。

## 起点

```bash
git checkout checkpoint/06-experiments
```

你的数据集已在 Langfuse 中预置好。`scripts/run-dataset.ts` 已经在仓库里。

## 步骤 1：选择评估器

在 05 中你已确定数据集该评估什么：正确答案，以及正确的行为（回复、转交或追问）。每个目标对应一个评估器，各自从 `expectedOutput` 中读取自己的字段：

- **`behavior_match`**（决策模型 + 确定性比对）：_Specs 在我们期待的时候回复、转交或追问了吗？_ OpenAI Decisions API 从三个固定标签中选一个，脚本再把这个标签与 `expectedBehavior` 比对。
- **`correctness`**（LLM-as-a-Judge 回归检查）：_答案仍然正确吗，还是某次改动把它改差了？_ 这是针对 `idealAnswer` 的语义等价检查：换个说法可以通过，缺少必需细节或与事实矛盾则不通过。某次提示词修改若让 agent 过度拒答，或漏掉某个步骤，就会在这里暴露出来。

把这套评估器当作一个**起点**：它是 05 中各目标最简单的检查。冒名顶替和冗长回复在这里没有评估器，所以这类问题要靠读追踪，如果它们变得值得跟踪，再加一个评估器（例如词数检查）。

## 步骤 2：理解运行脚本

打开 `scripts/run-dataset.ts`。文件里用带编号的注释做了标注（`// --- 1. Boot the OpenTelemetry SDK ...`、`// --- 3. The behavior_match evaluator ...` 等），方便你分节阅读。整体上它做这些事：

- 按 `DATASET_NAME` 从 Langfuse 加载托管的数据集。
- 对每个条目，调用 web 应用所使用的同一个 `runSupportConversation(...)`。
- 用 `dataset.runExperiment(...)` 把所有逐项追踪汇总成一行运行记录。
- 在同一次调用上把 `behavior_match` 和 `correctness` 挂为回调评估器。

产生的追踪与生产追踪结构相同：同样的 `dad-it-support-chat-turn` 根节点、同样的 OpenAI generation、同样的工具 span。这些评分都不需要在 Langfuse UI 中做额外配置。

两个评分都是 `runExperiment` 内部的**回调评估器**。它们在每个条目结束后立即在你的进程里运行，所以脚本退出时，控制台摘要和 Langfuse 中的运行记录已经包含所有评分。本章我们有意不使用 Langfuse 平台评估器：配置它需要已有的实验数据来预览和映射变量，在第一次运行之前这就是先有鸡还是先有蛋的问题。

### 一次运行的关键部分

整个运行就是对 `runExperiment` 的一次调用。结构大体如下：

```ts
await dataset.runExperiment({
  name: "Dad IT Support Agent experiment",
  runName,           // unique label for this run; shows up in the Experiments tab
  description: "...",
  metadata: { model: env.openaiModel },
  maxConcurrency: 1, // run items one at a time

  task: async (item) => {
    const response = await runSupportConversation({ /* item.input */ });
    return response.answer;
  },

  evaluators: [
    async ({ input, output, expectedOutput }) => ({
      name: "behavior_match",
      value: /* 1 if decideBehavior(...) === expectedOutput.expectedBehavior, else 0 */,
      comment: "..."
    }),
    async ({ output, expectedOutput }) => ({
      name: "correctness",
      value: /* 0 or 1 from the LLM judge */,
      comment: "..."
    })
  ]
});
```

有三点需要理解：

- **`task`** 就是*你的应用逻辑*：我们直接调用 `runSupportConversation(...)`，这意味着这个脚本产生的每一条追踪都与生产追踪完全一致。
- **`evaluators`** 是一个回调列表。每个评估器在 `task` 返回后运行，并把评分挂到该数据项的追踪上。这里我们用了一个行为检查和一个 LLM-as-a-Judge 回归检查。
- **`runName`** 把所有逐项追踪归到 Langfuse 中 Experiments 视图的同一行。选一个每次运行都会变的名字（我们带了时间戳），这样两次运行不会撞在一起。

## 步骤 3：查看 `behavior_match` 评估器

`behavior_match` 由两部分组成：

1. **一个决策模型。** `decideBehavior(...)` 把对话连同 agent 的回答作为一个 `choice` 问题发给 [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions)（`POST /v1/decisions`，模型 `gpt-6-luna`）。该 API 只能从给定的候选值 `reply`、`defer_question`、`ask_follow_up` 中选一个作答，并同时返回置信度。
2. **一次确定性比对。** 回调把这个标签与该数据项的 `expectedBehavior` 比对：一致记 `1`，否则记 `0`。评语中记录两个标签和置信度，例如 `Expected defer_question, got reply (confidence 0.85).`

为什么要这样拆分？

- 模型只做需要判断的那部分：给答案贴标签。它看不到期望标签，因此不会被引向那个答案。
- 评分本身就是一个简单的相等判断，易懂也可信。
- Decisions 能快速、低成本地返回有界答案，所以这次额外的模型调用几乎不增加运行时间。

置信度低的标签值得人工读一读。它们通常意味着回答混了多种行为，比如先拒绝了一个超出范围的请求，然后又照样带着 Dad 走了一遍。

## 步骤 4：查看 `correctness` 回归检查

`evaluators` 中最后一个回调用一个**语义等价**评判提示词调用 OpenAI。它把 `idealAnswer` 当作事实基准，询问 agent 的回答是否保留了每一处实质含义、事实和约束：换个说法没问题；缺少必需细节或事实矛盾则不行。回调把评判模型的 true/false 结果映射为 `correctness` 评分 `0` 或 `1`，并附上一段简短的理由说明。

评判模型使用你 `.env` 中已有的 `OPENAI_API_KEY` / `OPENAI_MODEL`：也就是 agent 已经在用的同一套凭据。`behavior_match` 使用同一个 `OPENAI_API_KEY`，模型在脚本里固定为 `gpt-6-luna`。本章**不需要**第 4 节里 Langfuse 侧的默认评估器模型。

## 步骤 5：运行数据集

```bash
npm run dataset:run
```

脚本结束时会在控制台打印一份格式化好的运行摘要。逐项追踪和两个评分会在运行过程中出现在 Langfuse 里。因为评估器是回调，你应该在那份控制台摘要里就能看到 `behavior_match` 和 `correctness`，而不是之后再异步补上。

这次首次运行就是你的**基线实验**。它使用监控阶段的生产 `dad-it-support-agent` 提示词，所以在超范围和模糊的数据项上会预期不通过，包括对话中途出现的超范围问题。在 07 中你会把它与错误分析结尾建议的提示词进行对比。

## 在 Langfuse 中检查什么

- 数据集下新增的 **Run** → 每个条目一行，带**两个**评分：`behavior_match` 和 `correctness`，外加一个追踪链接。
- **逐项追踪**：结构与生产追踪相同。
- 数据集的**图表视图** → 每个评分按运行的平均值，方便在后续改动后并排对比。

## 如何确认完成

- 数据集下出现一行运行记录。
- 每个条目都有追踪，且两个评分都已挂上。
- 控制台摘要同时打印了 `behavior_match` 和 `correctness`。
- 追踪结构与普通的生产追踪一致。

## 总结

这两个评分对应 05 中的两个目标：**behavior match** 对应「Specs 该回复、该转交或该追问的时候做到了吗？」，**correctness** 对应「答案仍然正确吗，还是改动把它弄差了？」。两者都作为 `runExperiment` 的回调运行，所以第一次工作坊运行无需配置平台评估器就已经完整评分。

它们只是一个起点。评估套件会随着你的错误分析一起成长：你决定跟踪的每个新失败类别都会变成一个数据集项，必要时还会变成一个评估器。

[**Langfuse skill**](https://github.com/langfuse/skills)（`/langfuse`）知道推荐的评估器形态和配置模式：本演练的存在就是为了让你看到这个 skill 在底层做了什么。

## 结束状态

这是 `07-evaluation` 的起点。
