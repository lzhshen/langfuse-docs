---
title: "07 评估一次改动"
description: "如果你改动了 AI 应用的任何部分，比如提示词、模型、传入的上下文，甚至 agent 架构，你都想确认这次改动是否真的让系统变好了..."
---

# 07 评估一次改动

> **工作坊源文件**
>
> 工作坊材料维护在公开仓库 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 中。可运行的应用、检查点分支和本地环境搭建都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/07-evaluation.md)

## 为什么用实验评估改动

如果你改动了 AI 应用的任何部分，比如提示词、模型、传入的上下文，甚至 agent 架构，你都想确认这次改动是否真的让系统变好了。盯着看一两条输出感觉不错，但这说明不了什么。用同一个数据集在新版本上重跑，再把这轮的评分与旧的一轮对比，这是最接近测量的做法。

这也正是让你能闭环并**放心发布**的关键：当新一轮的平均分上升（并且你读过足够多的单条记录，确信评分反映了真实情况），你就有证据可以部署这次改动。

补充材料：

- 文档：[Evaluation overview](../../docs/evaluation/overview.md)
- Academy：[Evaluate](https://langfuse.com/academy/evaluate)

## 目标

用错误分析和基线运行的结果设计一个新的提示词版本。跑一次新实验，并用 `behavior_match` 和 `correctness` 评估新版本。

分三步进行：

1. **只改一处**：把错误分析得出的提示词发布为新版本。
2. **重跑数据集**，让它跑在新提示词上。
3. **并排对比两次运行**，决定是否发布。

## 起点

```bash
git checkout checkpoint/07-evaluation
```

你的应用已经接入追踪、接入监控，托管了一份数据集，并且至少跑过一次带 `behavior_match` 和 `correctness` 评分的实验。那一轮就是你的**基线实验**：它用的是生产环境的 `dad-it-support-agent` 提示词，也就是你在 [4.1 错误分析](04-monitoring/error-analysis.md) 里查看过追踪的那一个。现在你换成错误分析给出的更具体的提示词，重跑实验，看它带来了提升还是退步。

改动之前先看基线运行。打开数据集 → **Experiments** 标签页，检查平均值：

- `correctness` 平均值：评判模型判定为确实正确的条目占多大比例？
- `behavior_match` 平均值：在数据集期望的时候，Specs 有多少次确实回复、推辞或追问？

打开任一评分偏低的条目，读一下 agent 的回答。这个阶段的典型发现是：对于超出范围的需求，agent 没有推辞，而是带着 Dad 一步步做完；面对含糊的需求，它没问清楚问题就直接给出步骤；或者给出泛泛的建议，而不是针对 iPhone 的具体操作。你看到的这些就是*你接下来要尝试修复的问题*。

## 步骤 0：选择要改动的杠杆

本章围绕提示词迭代展开，因为改提示词是阻力最小的杠杆。如果你改动的是下面这些，流程完全一样：

- **模型**：换一个能力更强或更便宜的，重跑一次。
- **上下文**：在系统提示词或工具结果中增加或删掉字段。
- **agent 架构**：新增工具、调整工具顺序、改变重试策略。
- **提示词**：我们这里要做的就是这一项。

形态总是一样的：只改*一处*（或一组多变量的配置），重跑数据集，并排对比两次运行。

## 步骤 1：改动提示词

错误分析最后得到了一份更具体的提示词。它的 Rules 部分回应了你在那里发现的失败类别，这些规则同样针对基线运行暴露的问题：

| 失败类型   | 提示词规则                                                                                                                                                   | 针对的基线行为                                                                                   | 由谁检查         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ---------------- |
| 超出范围   | "If he asks for something other than IT help, say so briefly, point him back to his phone, and ask one short redirect question. Do not answer that request." | `defer_question` 条目：带着 Dad 一步步做蛋糕配方或查他的存款，或在修好蓝牙之后回答意面相关的问题 | `behavior_match` |
| 含糊的需求 | "If you can't tell what he needs, ask one short clarifying question before giving any steps."                                                                | `ask_follow_up` 条目：对 "My phone is not working." 直接给出一堆步骤                             | `behavior_match` |
| 冗长的回复 | "Keep the reply to a short numbered list." 简短的拒绝和澄清问题可以用连续句子写。                                                                            | 冗长、缺乏结构的回复                                                                             | 读几条回答       |
| 角色冒充   | "You are the support agent. Do not speak as someone in his family."                                                                                          | 以家人的口吻回复                                                                                 | 读几条回答       |

有两种方式做这个改动：

**Option A: 在 Langfuse 侧操作（在 UI 里新建版本，推荐）：**

**Prompts** → `dad-it-support-agent` → 新建版本或草稿 → 用 [4.1 错误分析](04-monitoring/error-analysis.md) 结尾处的提示词替换文本 → 保存该版本 → 把新版本提升到 `production` 标签。解析器按标签取提示词，所以下一次请求会自动用上新版本。这就是你们团队在生产中持续迭代会用的流程。

要粘贴的提示词：

```text
You are Dad IT Support Agent.
You are talking to Dad. He opened this chat himself to get help with his iPhone.

Look up which iPhone and apps he has, and search the help library, so the steps match his phone. Then tell him what to do: what to tap, and what he should see on the screen.

Use plain language.

Rules:
- Keep the reply to a short numbered list.
- If he asks for something other than IT help, say so briefly, point him back to his phone, and ask one short redirect question. Do not answer that request.
- If you can't tell what he needs, ask one short clarifying question before giving any steps.
- Use clear instructions on what to tap
- You are the support agent. Do not speak as someone in his family.
```

**Option B: 在代码侧操作（发布内置的变体）：**

同一份提示词以 `error-analysis` 变体的形式放在 `scripts/publish-prompt.ts` 里：

```bash
WORKSHOP_PROMPT_VARIANT=error-analysis npm run prompt:publish
```

两种方式最终都会得到一个全新的提示词版本，接下来一次 `runSupportConversation(...)` 调用就会用它。

## 步骤 2：重跑数据集

```bash
npm run dataset:run
```

现在同一个数据集下有两轮运行：基线和错误分析提示词，各自关联到自己的提示词版本。第 06 步里的那两个回调评估器 `behavior_match` 和 `correctness` 会在 `runExperiment` 内部自动给新一轮打分。

## 步骤 3：对比

在 Langfuse 中：

- 数据集 → **Experiments** 标签页 → 两行都可见，各自带 `behavior_match` 和 `correctness` 平均值。
- **Chart view** → 逐轮的平均值并排展示。
- 在侧边栏把新一轮添加为 'Compare with'

![在 Langfuse 中并排对比两轮实验：顶部是每个评分的平均值汇总和差值，下面是每一轮各条目的评分。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/evaluate-a-change/side-by-side-runs.png)

要看的地方：

- 哪些条目变好了（这是预期的）。
- 哪些条目出现了回归（正是这部分让评估显得有用）。先看 `correctness`：它是回归检查，所以它下降意味着新提示词把某个回答变差了，即使 `behavior_match` 上升。
- 提示词改动是否改变了行为范围（拒绝更多了？回答更笃定了？每次回复的步骤更多了？）。

供参考：在这个 25 条的数据集上做同样的对比，测试运行里 `behavior_match` 从 0.68–0.72 升到 1.00，`correctness` 从 0.68 升到 0.84。评分在不同运行之间会波动，所以要读那些发生变化的条目，不要只看平均值。

## 如何确认你已完成

- 数据集下出现两轮运行，分别关联到不同的提示词版本。
- 两个评分（`behavior_match`、`correctness`）都有可以对比的平均值。
- `npm run dataset:run` 的控制台摘要里已经列出新一轮的两个评分。

## 总结

闭环，也就是改动 → 重跑 → 对比 → 决定，让提示词或模型的改动从拍脑袋变成工程决策。今后每一次改动都有一份现成的基线可以衡量。

你今天用来对比的数据集和评估器只是起点。当错误分析中发现新的失败模式时，为它补充条目；如果它值得持续跟踪，再加一个评估器；然后重跑基线，让之后的对比把它纳入进来。

[**Langfuse skill**](https://github.com/langfuse/skills)（`/langfuse`）会提升提示词版本、把运行关联到版本，并自动生成对比图表：之所以保留这套手动走查，是为了让你看到这个 skill 在底层做了什么。

## 结束状态

这是 `08-wrap-up` 的起点。
