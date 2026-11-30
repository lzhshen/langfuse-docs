---
title: 概述
seoTitle: LLM 评估评分
description: 评分是 Langfuse 用于存储评估结果的通用数据对象。了解评分类型、如何创建评分，以及何时使用评分。
sidebarTitle: 概述
---

# 评分

评分（score）是 Langfuse 用于存储评估结果的通用数据对象。任何时候你想为 LLM 输出赋予一个质量判断，无论来自[人工标注](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)、[LLM judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)、[程序化检查](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)，还是终端用户反馈，结果都会以评分的形式存储。

每个评分都有一个**名称**（例如 `"correctness"` 或 `"helpfulness"`）、一个**值**和一个**[数据类型](#评分类型)**。评分还支持可选的**[评论](#评分评论)**，用于补充上下文。

评分可以挂到[追踪（trace）](https://langfuse.com/docs/observability/data-model#observations-and-traces)、[观测（observation）](https://langfuse.com/docs/observability/data-model#observations-and-traces)、[会话](https://langfuse.com/docs/observability/data-model#sessions)或[数据集实验](https://langfuse.com/docs/evaluation/experiments/data-model)上。最常见的情况是把评分挂到追踪上，用来评估一次端到端的交互。

有了评分之后，它们会出现在[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics)中，可以在[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)中可视化，也可以通过 [API](https://langfuse.com/docs/api) 查询。

## 何时使用评分

当你不只想观察应用做了什么，还想衡量它做得有多好时，评分就开始发挥作用了。常见用例：

- **收集用户反馈**：从用户那里采集点赞/点踩或星级评分，并挂到追踪上。参见[用户反馈指南](https://langfuse.com/docs/observability/features/user-feedback)。
- **监控生产质量**：设置自动化评估器（例如 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)），持续为线上追踪打分，检查幻觉、相关性或语气等问题。
- **运行护栏**：为输出是否通过安全检查打分，例如 PII 检测、格式校验或内容政策合规。
- **用实验对比变更**：当你改动提示词、模型或流水线时，运行一次[实验](https://langfuse.com/docs/evaluation/experiments)，让新版本在数据集上打分。

## 评分类型

Langfuse 支持四种评分数据类型：

| 类型          | 值                                                                | 使用场景                                                                                                                                                                              |
| ------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NUMERIC`     | 浮点数（例如 `0.9`）                                              | 连续型判断，例如准确度、相关性或相似度评分                                                                                                                                            |
| `CATEGORICAL` | 来自预定义分类的字符串（例如 `"correct"`、`"partially correct"`） | 可取值集合事先已知的离散分类                                                                                                                                                          |
| `BOOLEAN`     | `0` 或 `1`                                                        | 通过/不通过类检查，例如幻觉检测或格式校验                                                                                                                                             |
| `TEXT`        | 自由格式字符串（1-500 个字符）                                    | 开放式标注，例如评审备注或定性反馈。常在通过[轴心编码](https://en.wikipedia.org/wiki/Axial_coding)形式化为可量化评分之前，用于[开放编码](https://en.wikipedia.org/wiki/Open_coding)。 |

文本评分面向定性、开放式的打分。由于自由格式文本无法有意义地聚合或比较，文本评分不支持用于[实验](https://langfuse.com/docs/evaluation/core-concepts#experiments)、[LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)和[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics)。

_[视频：添加布尔评分和文本评分](https://static.langfuse.com/docs-videos/score-types.mp4)：一条客服回复的观测。点击 “Annotate”，再点击 “Add score”，选择 Cites Help Article (Boolean)；点击 False。添加 Reviewer Notes (Text) 并输入一条备注。两个评分都会列在该观测的 Scores 标签页中。_

## 如何创建评分

有五种添加评分的方式：

- **LLM-as-a-Judge**：设置[自动化评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)，按自定义标准（例如幻觉、语气、相关性）为追踪打分。这些评估器可以返回数值型或分类评分以及推理说明，并且可以跑在线上生产追踪或实验结果上。
- **代码评估器**：在 Langfuse 中运行[自定义 Python 或 TypeScript 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)，做确定性检查，例如精确匹配、JSON 校验或自定义业务规则。
- **通过 UI 打分**：团队成员可以直接在 Langfuse UI 中[手动给](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)追踪、观测或会话打分。这需要先设置好[评分配置](https://langfuse.com/faq/all/manage-score-configs)。
- **标注队列**：设置[结构化审核工作流](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)，让审核者逐批处理追踪。
- **通过 API/SDK 打分**：从应用代码中[以编程方式添加评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)。用户反馈（点赞/点踩、星级评分）、护栏结果或自定义评估流水线都适合用这种方式。

## 该用评分还是标签？

|              | 评分                                       | 标签                       |
| ------------ | ------------------------------------------ | -------------------------- |
| **目的**     | 衡量某事物*有多好*                         | 描述某事物*是什么*         |
| **数据**     | 数值、分类、布尔或文本值                   | 简单的字符串标签           |
| **添加时机** | 任何时候都可以添加，包括在追踪创建很久之后 | 在追踪时设置，之后无法更改 |
| **用途**     | 质量衡量、分析、实验                       | 筛选、分群、组织           |

经验法则：如果你在追踪时就已经知道分类（例如是哪个功能或 API 端点触发了这条追踪），就用[标签](https://langfuse.com/docs/observability/features/tags)。如果你需要稍后再对追踪进行分类或评估，就用评分。

## 评分评论

每个评分都支持一个可选的**评论**字段。用它记录推理过程（例如 LLM judge 为什么给出某个分数）、评审备注，或有助于他人理解评分值的上下文。评论会在 Langfuse UI 中与评分一起显示。

如果要记录独立的定性反馈，请使用 [`TEXT` 评分](#评分类型)，不要用评论——评论最适合用来为已有评分补充推理。
