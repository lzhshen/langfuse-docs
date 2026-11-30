---
title: 概述
seoTitle: "LLM 应用评估"
description: 使用 Langfuse，你可以在一个地方汇总所有 LLM 评估结果。你可以组合多种评估指标，例如基于模型的评估（LLM-as-a-Judge）、人工标注，或通过 API/SDK 实现完全自定义的评估流程。这样你就能衡量 LLM 应用的质量、语气、事实准确性、完整性和其他维度。
---

# 评估概述

评估为你的 LLM 应用行为提供可重复的检查。你用数据取代猜测，在发布改动之前捕捉回归。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

![Langfuse 实验对比，展示带评分的实验结果，以及一个包含输入和输出的实验条目追踪。](https://langfuse.com/images/docs/experiment-comparison-peek-view.png)

评估贯穿 [AI 工程循环](https://langfuse.com/academy/ai-engineering-loop)的大部分环节：你为生产环境中的线上追踪打分，把有意思的示例变成数据集，运行实验以对比改动，再用人工或自动评估器评判结果。它既发生在**在线**场景，针对线上生产追踪；也发生在**离线**场景，即发布改动之前。

AI 工程循环：

- [追踪](https://langfuse.com/academy/tracing)：追踪、会话、agent、提示词
- [监控](https://langfuse.com/academy/monitoring)：仪表盘、LLM-as-judge、反馈
- [构建数据集](https://langfuse.com/academy/datasets)：数据集、把功能当作测试
- [实验](https://langfuse.com/academy/experiments)：提示词、模型、代码变体
- [评估](https://langfuse.com/academy/evaluate)：评判器、自定义评估、标注

在生产环境中，对应用做追踪和监控，并直接针对监控暴露出的问题迭代。在开发阶段，构建数据集，然后实验和评估，不断迭代直到某个改动足够好。部署它，循环又会在新的追踪上重新开始。

[**观看这段演示**](https://langfuse.com/watch-demo)，了解 Langfuse 评估以及如何用它改进你的 LLM 应用。

## 快速开始

你可以评估以下两者：

- [实时进入的追踪](https://langfuse.com/docs/evaluation/get-started/online)，衡量生产数据的质量并跟踪随时间变化的趋势。
- [在预定义数据集上运行你现有的应用](https://langfuse.com/docs/evaluation/get-started/offline)，确认你的改动已准备好上生产。

想了解更多评估器、评分、数据集和实验如何配合的内容，请阅读[核心概念](https://langfuse.com/docs/evaluation/core-concepts)。

要在回归发布前捕捉它们，请在 CI 中运行实验：把 [`langfuse/experiment-action`](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd) GitHub Action 加入 `pull_request` 工作流，并在评分违反阈值时从实验脚本中抛出 `RegressionError`；该 action 随后会让任务失败。它适用于 Langfuse Cloud 和自托管的 Langfuse。

如果你在找其他特定工作流，用下表找到合适的功能页面：

| 如果你想……                        | 使用这个 Langfuse 功能                                                                                                                                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 手动审核并给追踪打分              | [标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)、[通过 UI 添加评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)                                                                                                                  |
| 把实验答案交给 QA 团队            | [审核实验答案](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues#review-experiment-answers)、[分享对比结果](https://langfuse.com/docs/evaluation/experiments/compare-experiments#share-results)                                                                           |
| 收集最终用户的反馈                | [用户反馈](https://langfuse.com/docs/observability/features/user-feedback)                                                                                                                                                                                                                        |
| 在追踪上留下开放式备注            | [文本评分](https://langfuse.com/docs/evaluation/scores/overview#score-types)、[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)                                                                                                                               |
| 构建一套可复用的测试用例          | [数据集](https://langfuse.com/docs/evaluation/experiments/datasets)                                                                                                                                                                                                                               |
| 并排对比提示词、模型或代码改动    | [通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)、[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)、[通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry) |
| 在出现回归时阻止部署              | [CI/CD 实验](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd)                                                                                                                                                                                                                  |
| 在应用或 CI 流程中复用检查        | [评估现有应用](https://langfuse.com/resources/engineering/evaluate-existing-application)                                                                                                                                                                                                          |
| 运行确定性检查                    | [代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)                                                                                                                                                                                                             |
| 自动为线上生产追踪打分            | [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)、[决策模型评估器](https://langfuse.com/docs/evaluation/evaluation-methods/decision-models)、[通过 API/SDK 添加评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)              |
| 检查 LLM 评判器是否与人工标签一致 | [校准你的 LLM-as-a-judge](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)、[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics#human-vs-ai-annotation-agreement)                                                                                                 |
| 查看评分随时间的变化趋势          | [评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics)、[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)                                                                                                                                             |

已经知道自己要找什么？在侧边栏浏览*评估方法*和*实验*。

## GitHub 讨论

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)
