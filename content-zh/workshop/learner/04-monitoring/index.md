---
title: "04 监控"
description: "追踪会记录你的 agent 执行的每一步。系统一旦进入生产环境或面对更大规模的测试，数据量就会迅速增长，直到逐条查看..."
---

# 04 监控

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境准备都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/04-monitoring.md)

## 为什么要监控

追踪会记录你的 agent 执行的每一步。系统一旦进入生产环境或面对更大规模的测试，数据量就会迅速增长，逐条查看每条追踪并从中找出规律就不再可行。

监控是你在规模化视角下查看这些追踪数据的方式。它涵盖随时间变化的聚合指标与趋势、推导失败模式的方法，也涵盖挑出值得进一步细看的单次执行的各类信号。

## 处理生产追踪的几种方式

在规模化处理生产数据时，有几种不同的方式。

### 查看成本、延迟与质量

每条追踪上都会记录成本和延迟。借助[仪表盘](../../../docs/metrics/features/custom-dashboards.md)，你可以构建随时间变化的聚合指标视图，例如每个模型的支出、最常用的工具调用，以及最可能失败的工具。

![首页：追踪量、模型成本和评分。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/home-dashboard.png)

### 做结构化的错误分析

错误分析是一种结构化地识别应用中失败模式的方法。错误分析由人来执行，通常是领域专家，并且随着应用不断演进，这个过程值得反复进行。

![失败类别，每个失败模式一根柱子。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/failure-categories.png)

Academy 中关于[错误分析](https://langfuse.com/academy/monitoring/error-analysis)的页面进一步讲解了如何开展这种方法。

在[4.1 错误分析](error-analysis.md)的动手实验里，我们一起对 Dad IT Support Agent 做错误分析。

### 检测主题与问题

错误分析通过阅读追踪来找出失败模式。这项工作由人来做，从单个案例开始。主题与问题检测则是规模化的方式：它把追踪归入可配置的维度，例如意图、情绪、结果和问题。这样就能看出系统当前在处理什么，以及这些情况随时间如何变化。

![已加载的 Topics 矩形树图，包含模型生成的群组和一张追踪表。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/result-treemap.png)

在[4.2 检测主题与问题](topics.md)的动手实验里，我们一起对 Dad IT Support Agent 做主题与问题检测。

### 从用户那里捕获信号

信号是用户做出或说出的、能反映这一轮对话感受的东西，以评分的形式存储在追踪上。它是使用当下的一种判断。

聊天类 agent 能从捕获信号中获益。任何与人交互的 agent，都可以把成功、完成或出现问题的信号作为评分附加到它的追踪上。

对 Specs 来说，我们先从两个对话信号开始。我们识别 Dad 是否不认同这些步骤，以及 Dad 是否在用全大写写字。两者都是强烈的迹象，说明上一个回答失败了，或者至少说明这段对话值得进一步查看。

![随时间变化的对话信号，每个评分一张图。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-frustration-dashboard.png)

Academy 中关于[捕获信号](https://langfuse.com/academy/monitoring/capturing-signals)的页面梳理了显式评分、行为信号、对话信号和结果。

在[4.3 捕获信号](capturing-signals.md)的动手实验里，我们一起对 Dad IT Support Agent 做信号捕获。
