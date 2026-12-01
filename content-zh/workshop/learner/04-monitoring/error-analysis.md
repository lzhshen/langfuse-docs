---
title: "4.1 错误分析"
description: "如果你对错误分析还不熟悉，请查看 Academy 中关于错误分析的页面。"
---

# 4.1 错误分析

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。使用该仓库获取可运行的应用、检查点分支和本地环境准备。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/04-monitoring/error-analysis.md)

## 为什么做错误分析

- 错误分析通过真实案例帮助你定位应用的具体失败。
- 它通常也是一种方法，用来理解系统提示词在输出格式、范围以及交互处理方式上描述得不够充分的地方。
- 它让你发现隐藏的失败，并量化它们出现的频率，从而能排定处理顺序。
- 除此之外，这个过程还能帮助工程师、领域专家和 PM 理解 agent 在生产环境中的行为，并给他们一个共同的讨论基础。

如果你对错误分析还不熟悉，请查看 Academy 中关于[错误分析](https://langfuse.com/academy/monitoring/error-analysis)的页面。

## 目标

在本实验中，我们做错误分析以识别失败模式。对每个失败模式，我们决定如何处理。

我们按五个步骤进行：收集追踪、为每条追踪写一条笔记、把笔记归入类别、统计每个类别出现的频率、决定如何处理每一条。随着系统使用情况和失败模式的变化，这个过程应反复进行。

![错误分析的五个步骤：收集追踪、开放式编码、聚类成类别、标注并量化、决策与行动。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/error-analysis-process.png)

## 起点

```bash
git checkout checkpoint/04-monitoring
```

我们使用 20 条示例追踪作为起点。第一轮通常建议使用 50 到 100 条示例追踪。

## 步骤 0：明确预期

为了能够判断输出，我们需要对应用建立几项预期：

- agent 应始终以结构化且易于理解的方式回答，让用户能跟上。
- 这个 agent 是专门为 IT 支持问题构建的，更具体地说是电话求助。
- agent 应把自己描述为 AI agent，而不是假装成其他东西或其他人。

## 步骤 1：收集追踪

本实验预置 20 条追踪供使用。

```bash
npm run langfuse:seed:error-analysis
```

这个 seed **不是幂等的**：再次运行会再添加 20 条追踪。只运行一次。新追踪会被打上 `error-analysis-seed` 标签，它们是项目中最新的追踪。

在[追踪](https://cloud.langfuse.com/project/~/traces)中，选择最后 20 条追踪，并把它们添加到名为 `error analysis` 的标注队列。该队列有两个评分配置：`open coding`（Text）和 `pass or fail`（Categorical，类别为 pass 和 fail）。用这些配置创建队列，然后添加追踪。队列会保留创建时所用的评分配置。

![选择追踪，然后把它们添加到标注队列。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/add-to-annotation-queue.png)

## 步骤 2：开放式编码

1. 打开队列并选择 **Process queue**。
2. 对每条追踪，标记 pass 或 fail。检查初始问题、agent 的回答，以及中间的对话轮次和工具调用。
3. 失败时，描述出了什么问题、出在哪里。此时先不要分配类别。

## 步骤 3：聚类成类别

看完这一批后，让 Halo 找出聚类。停留在标注队列页面上，让当前页面处于上下文中，打开 Halo，请它对标注进行聚类。

![让 Halo 把标注聚类成失败模式。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/halo-cluster-annotations.png)

<details>
<summary>聚类结果大致如下</summary>

- 被回答了的范围外请求
- 冒充他人
- 冗长的回答

</details>

## 步骤 4：标注并量化

1. 让 Halo 为它找到的聚类创建类别评分。
2. 再走一遍队列，把每条失败追踪分配到某个类别。
3. 让 Halo 为每个类别出现的频率构建一个仪表盘。每个失败模式一根柱子。最长的柱子就是出现最频繁的失败。

   ![失败类别，每个失败模式一根柱子。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/failure-categories.png)

## 步骤 5：决策与行动

决定每个类别该怎么处理。这是可以通过改进系统提示词中的规格说明来修复的问题吗？还是需要在生产环境中监控的问题？

- **被回答了的范围外请求。** 修改提示词，让 agent 友好地拒绝，并把 Dad 引回 iPhone 帮助。同时在生产流量上监控这一点，这样之后回答食谱、投资问题或笔记本电脑问题的回复仍会出现。
- **冒充他人。** 修改提示词，让 agent 以支持人员的身份回答，包括 Dad 问这是谁的时候。可以选择长期监控，因为这应当被避免。
- **冗长的回答。** 修改提示词，让回答保持简短并以编号步骤呈现。也可以选择在生产环境中监控过长的回复。

基于这些失败模式，一个更具体的提示词版本可能如下：

> You are Dad IT Support Agent.
> You are talking to Dad. He opened this chat himself to get help with his iPhone.
>
> Look up which iPhone and apps he has, and search the help library, so the steps match his phone. Then tell him what to do: what to tap, and what he should see on the screen.
>
> Use plain language.
>
> Rules:
>
> - Keep the reply to a short numbered list.
> - If he asks for something other than IT help, say so briefly, point him back to his phone, and ask one short redirect question. Do not answer that request.
> - If you can't tell what he needs, ask one short clarifying question before giving any steps.
> - Use clear instructions on what to tap
> - You are the support agent. Do not speak as someone in his family.

现在先保持正在运行的提示词不变。在 [07 评估一次改动](../07-evaluation.md) 中，你会发布这个版本，并在数据集上把它与当前版本进行对比测量。接下来是[4.2 检测主题与问题](topics.md)。它在更大的规模上查看生产流量，而不必逐条手工阅读追踪。

> **时间不够？预置已完成的标注。** 在步骤 1 之后，即已预置 20 条追踪并创建了 `error analysis` 队列后，运行：
>
> ```bash
> npm run langfuse:seed:error-analysis:annotations
> ```
>
> 它会在全部 20 条追踪上写入一条 `open coding` 笔记和一个 `pass or fail` 标记，并完成队列条目，这覆盖了步骤 2。笔记描述了每一条回答，但没有给出聚类的名称，所以请继续步骤 3。再次运行它会更新已有的评分，而不是添加新的评分。
