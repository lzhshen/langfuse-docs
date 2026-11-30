---
title: 数据模型
description: Langfuse 中 Score 与 ScoreConfig 对象的数据模型。
sidebarTitle: 数据模型
---

# 评分数据模型

本页介绍 Langfuse 中评分相关对象的数据模型。关于评分是什么、什么时候使用的概述，参见[评分概述](https://langfuse.com/docs/evaluation/scores/overview)。关于数据集、数据集实验和函数定义，参见[实验数据模型](https://langfuse.com/docs/evaluation/experiments/data-model)。

详细参考请见

- [Python SDK 参考](https://python.reference.langfuse.com)
- [JS/TS SDK 参考](https://js.reference.langfuse.com)
- [API 参考](https://api.reference.langfuse.com)

## 评分

评分（score）是存储评估结果的数据对象。它用来把评估分数赋给追踪（trace）、观测（observation）、会话或数据集实验。评分可以手动添加（通过标注）、以编程方式添加（通过 SDK/API），或由 LLM-as-a-Judge 评估器自动添加。

<br />

```mermaid
classDiagram
direction LR
    class Score {
        id
        name
        value
        stringValue
        dataType
        source
        comment
        configId
    }

    Score --> Trace: traceId
    Score --> Observation: observationId
    Score --> Session: sessionId
    Score --> DatasetRun: datasetRunId
```

评分具有以下属性：

- 每个评分都**恰好引用** `Trace`、`Observation`、`Session` 或 `DatasetRun` 之一
- 评分的类型为**数值**、**分类**、**布尔**或**文本**（参见[评分类型](https://langfuse.com/docs/evaluation/scores/overview#score-types)）
- 评分可以**选择性地关联到一个 `ScoreConfig`**，以确保它符合特定 schema

### Score 对象

| 属性            | 类型   | 必填 | 描述                                                                                                                    |
| --------------- | ------ | ---- | ----------------------------------------------------------------------------------------------------------------------- |
| `id`            | string | 是   | 评分的唯一标识符。由 SDK 自动生成。也可以选择用作幂等键来更新评分。                                                     |
| `name`          | string | 是   | 评分名称，例如 user_feedback、hallucination_eval                                                                        |
| `value`         | number | 否   | 评分的数值。数值型和布尔型评分始终有定义。分类评分可选。文本评分不使用。                                                |
| `stringValue`   | string | 否   | 评分的字符串值。用于分类、布尔（字符串等价形式）和文本数据类型。如果提供了 `configId`，分类评分会根据配置自动设置该值。 |
| `dataType`      | string | 否   | 提供 `configId` 时根据配置的数据类型自动设置。否则可以手动定义为 `NUMERIC`、`CATEGORICAL`、`BOOLEAN` 或 `TEXT`          |
| `source`        | string | 是   | 根据评分的来源自动设置。可以是 `API`、`EVAL` 或 `ANNOTATION`                                                            |
| `comment`       | string | 否   | 评估评论，常用于用户反馈、评估推理输出或内部备注                                                                        |
| `traceId`       | string | 否   | 该评分关联的追踪的 id                                                                                                   |
| `observationId` | string | 否   | 该评分关联的观测（例如 LLM 调用）的 id                                                                                  |
| `sessionId`     | string | 否   | 该评分关联的会话的 id                                                                                                   |
| `datasetRunId`  | string | 否   | 该评分关联的数据集实验的 id                                                                                             |
| `configId`      | string | 否   | 评分配置 id，用于确保评分遵循特定 schema。可以在 Langfuse UI 或通过 API 定义。                                          |

### 常见用例

| 层级        | 描述                             |
| ----------- | -------------------------------- |
| Trace       | 用于评估单次交互。（最常见）     |
| Observation | 用于评估追踪层级以下的单个观测。 |
| Session     | 用于对多次交互的输出做整体评估。 |
| Dataset Run | 用于数据集实验的性能评分。       |

## 评分配置

评分配置（score config）用于确保你的评分遵循特定 schema。使用评分配置，可以在团队内统一评分 schema，并保证评分在未来分析中保持一致、可比较。

你可以在 Langfuse UI 或通过 API 定义 `ScoreConfig`。配置不可修改，但可以归档（并随时恢复）。

```mermaid
classDiagram
  Score --> ScoreConfig: configId
```

一个评分配置包括：

- **评分名称**
- **数据类型：** `NUMERIC`、`CATEGORICAL`、`BOOLEAN`、`TEXT`
- **评分值范围的约束**（数值型为最小值/最大值，分类数据类型为自定义分类，文本为 1-500 个字符）

### ScoreConfig 对象

| 属性          | 类型    | 必填 | 描述                                                 |
| ------------- | ------- | ---- | ---------------------------------------------------- |
| `id`          | string  | 是   | 评分配置的唯一标识符。                               |
| `name`        | string  | 是   | 评分配置名称，例如 user_feedback、hallucination_eval |
| `dataType`    | string  | 是   | 可以是 `NUMERIC`、`CATEGORICAL`、`BOOLEAN` 或 `TEXT` |
| `isArchived`  | boolean | 否   | 该评分配置是否已归档。默认 false                     |
| `minValue`    | number  | 否   | 设置数值型评分的最小值。未设置时，最小值默认为 -∞    |
| `maxValue`    | number  | 否   | 设置数值型评分的最大值。未设置时，最大值默认为 +∞    |
| `categories`  | list    | 否   | 为分类评分定义分类。由标签和值组成的对象列表         |
| `description` | string  | 否   | 提供该评分配置的进一步说明                           |
