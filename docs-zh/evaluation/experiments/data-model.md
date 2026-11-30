---
title: 实验数据模型
description: Datasets、DatasetItems、DatasetRuns、DatasetRunItems 的数据模型，以及 Task 与 Evaluator 的函数定义。
sidebarTitle: 数据模型
---

# 实验数据模型

本页介绍 Langfuse 中与实验相关对象的数据模型。想了解这些对象如何协同工作，见[概念](https://langfuse.com/docs/evaluation/core-concepts)页面。评分与评分配置对象的说明见[评分数据模型](https://langfuse.com/docs/evaluation/scores/data-model)。

详细参考请见

- [Python SDK 参考](https://python.reference.langfuse.com)
- [JS/TS SDK 参考](https://js.reference.langfuse.com)
- [API 参考](https://api.reference.langfuse.com)

## 实验如何创建

你可以通过以下方式之一在 Langfuse 中创建实验运行：

| 方式                                                                                                          | 适用场景                                                               |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)                     | Python 或 JS/TS 实验运行器                                             |
| [通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)                       | 从数据集页面运行提示词或模型实验                                       |
| [通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry) | 直接使用 OTEL 数据摄取：其他语言、自定义 OTLP 管道，或重新摄取实验追踪 |

要在实验运行、条目和评分产生之后**读取**它们，请使用 [Experiments API](https://langfuse.com/docs/api-and-data-platform/features/public-api#experiments)。目前没有用于创建新实验运行的公开 REST 端点；旧的 `POST /api/public/dataset-run-items` 路径已弃用。

## 对象

### 数据集

数据集是一组输入，并可选择性地包含预期输出，可在数据集运行中使用。

`Dataset` 是 `DatasetItem` 的集合。

```mermaid
classDiagram
direction LR
    class Dataset {
        name
        description
        metadata
    }

    class DatasetItem {
        datasetName
        input
        expectedOutput
        metadata
        sourceTraceId
        sourceObservationId
        id
        status
    }

    Dataset "1" --> "n" DatasetItem
```

#### Dataset 对象

| 属性                      | 类型   | 必填 | 描述                        |
| ------------------------- | ------ | ---- | --------------------------- |
| `id`                      | string | 是   | 数据集的唯一标识符          |
| `name`                    | string | 是   | 数据集的名称                |
| `description`             | string | 否   | 数据集的描述                |
| `metadata`                | object | 否   | 数据集的附加元数据          |
| `remoteExperimentUrl`     | string | 否   | 用于触发实验的 webhook 端点 |
| `remoteExperimentPayload` | object | 否   | 用于触发实验的载荷          |

#### DatasetItem 对象

| 属性                  | 类型          | 必填 | 描述                                                                                                                                |
| --------------------- | ------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `id`                  | string        | 是   | 数据集条目的唯一标识符。数据集条目按其 id 进行 upsert。id 必须唯一（项目级），且不能跨数据集复用。                                  |
| `datasetId`           | string        | 是   | 该条目所属数据集的 ID                                                                                                               |
| `input`               | object        | 否   | 数据集条目的输入数据                                                                                                                |
| `expectedOutput`      | object        | 否   | 数据集条目的预期输出数据                                                                                                            |
| `metadata`            | object        | 否   | 数据集条目的附加元数据                                                                                                              |
| `mediaReferences`     | object[]      | 否   | 在 `input`、`expectedOutput` 和 `metadata` 中找到的已解析媒体引用。包含在 SDK 拉取数据集时，以及包含已解析数据集媒体的 API 响应中。 |
| `sourceTraceId`       | string        | 否   | 用于把该数据集条目关联到来源追踪的 ID                                                                                               |
| `sourceObservationId` | string        | 否   | 用于把该数据集条目关联到来源观测的 ID                                                                                               |
| `status`              | DatasetStatus | 否   | 数据集条目的状态。新建条目默认为 ACTIVE。可选值：`ACTIVE`、`ARCHIVED`                                                               |

#### DatasetItemMediaReference 对象

数据集条目的媒体引用，把 `input`、`expectedOutput` 或 `metadata` 中存储的媒体 token 指向一个签名的媒体下载 URL。

| 属性              | 类型   | 必填            | 描述                                                                                                                 |
| ----------------- | ------ | --------------- | -------------------------------------------------------------------------------------------------------------------- |
| `field`           | string | 是              | 包含该引用的数据集条目属性的字段枚举。取值为 `input`、`expected_output`（对应 `expectedOutput`）或 `metadata` 之一。 |
| `referenceString` | string | 是              | 存储在数据集条目中的原始 Langfuse 媒体引用字符串。                                                                   |
| `jsonPath`        | string | 是              | 该字段内含该引用的字符串的 JSONPath，例如 `$['image']`。                                                             |
| `media`           | object | 是（可为 null） | 已解析的媒体元数据。若引用的媒体不存在或尚未成功上传，则为 `null`。                                                  |

嵌套的 `media` 对象包含 `mediaId`、`contentType`、`contentLength`、`url` 和 `urlExpiry`。`url` 是带签名的下载 URL，应在过期日期之前使用。要刷新签名 URL，请重新拉取数据集。

### DatasetRun（实验运行）

数据集运行用于让你的 LLM 应用跑一遍数据集，并可选地对结果应用评估方法。这通常称为实验运行。

<br />

```mermaid
classDiagram
direction LR
    class DatasetRun {
        id
        name
        description
        metadata
        datasetId
    }

    DatasetRun "1" --> "n" DatasetRunItem

    class DatasetRunItem {
        id
        datasetRunId
        datasetItemId
        traceId
        observationId
    }
```

#### DatasetRun 对象

| 属性          | 类型   | 必填 | 描述                   |
| ------------- | ------ | ---- | ---------------------- |
| `id`          | string | 是   | 数据集运行的唯一标识符 |
| `name`        | string | 是   | 数据集运行的名称       |
| `description` | string | 否   | 数据集运行的描述       |
| `metadata`    | object | 否   | 数据集运行的附加元数据 |
| `datasetId`   | string | 是   | 该运行所属数据集的 ID  |

实验的元数据与描述描述的是整次运行，而不是单个条目。Python 和 JS/TS 实验运行器会把实验元数据传播到子观测，但只把描述直接设置在实验条目的根观测上，不传播给子观测。请让每个字段在携带它的各个观测上保持一致。直接使用数据摄取时，请遵循
[OpenTelemetry 实验属性指南](https://langfuse.com/integrations/native/opentelemetry/experiments)。

#### DatasetRunItem 对象

| 属性            | 类型   | 必填 | 描述                            |
| --------------- | ------ | ---- | ------------------------------- |
| `id`            | string | 是   | 数据集运行条目的唯一标识符      |
| `datasetRunId`  | string | 是   | 该条目所属数据集运行的 ID       |
| `datasetItemId` | string | 是   | 要关联到该运行的数据集条目的 ID |
| `traceId`       | string | 是   | 要关联到该运行的追踪的 ID       |
| `observationId` | string | 否   | 要关联到该运行的观测的 ID       |

Langfuse 目前假定实验不包含重复：每个数据集条目在每次实验中出现一次。因此，读取时在一次实验内每个数据集条目最多返回一个实验条目。对重复的支持记录在 [#5855](https://github.com/langfuse/langfuse/issues/5855)。

多数情况下，我们建议 DatasetRunItem 直接引用 Trace ID。对 Observation ID 的引用是为了向后兼容更早的 SDK 版本。

### 端到端数据关系

一次实验可以组合多个 Langfuse 对象：

- `DatasetRuns`（即实验运行）由你的 LLM 应用遍历 `DatasetItem` 创建，条目取自 `Dataset` 的全部或部分。
- 每个作为输入传入 LLM 应用的 `DatasetItem` 会创建一个 `DatasetRunItem` 和一个 `Trace`。
- 可选地，可以添加 `Score` 到 `Trace` 上，在 `DatasetRun` 期间评估 LLM 应用的输出。

<br />

```mermaid
classDiagram
direction LR
	namespace Datasets {
        class Dataset {
        }
        class DatasetItem {
        }
    }
    namespace DatasetRuns {
        class DatasetRun {
        }
        class DatasetRunItem {
        }
    }
    namespace Observability {
        class Trace {
        }
        class Observation {
        }
        }
    namespace Evals {
        class Score {
        }
    }


    class DatasetRun {
    }

    class DatasetRunItem {
    }

    class Dataset {
    }

    class DatasetItem {
    }

    class Trace {
	    input
	    output
    }

    class Observation {
        input
	    output
    }

    class Score {
	    name
	    value
	    comment
    }

    Dataset "1" --> "n" DatasetItem
    Dataset "1" --> "n" DatasetRun
    DatasetRun "1" --> "n" DatasetRunItem
    DatasetRunItem "1" --> "1" DatasetItem
    Trace "1" --> "n" Observation
    DatasetRunItem "1" --> "1" Trace
    DatasetRunItem "1" --> "0..1" Observation
    Observation "1" --> "n" Score
    Trace "1" --> "n" Score
```

关于这些对象在概念上如何协同工作，见[概念页面](https://langfuse.com/docs/evaluation/core-concepts)。
关于追踪与观测的更多细节，见[可观测性核心概念页面](https://langfuse.com/docs/observability/data-model)。
关于评分与评分配置对象的更多细节，见[评分数据模型](https://langfuse.com/docs/evaluation/scores/data-model)。

## 函数定义

通过 SDK 运行实验时，你需要定义**任务**函数和**评估器**函数。这些是用户定义的函数，实验运行器会为每个数据集条目调用它们。想了解实验在概念上如何工作，见[概念页面](https://langfuse.com/docs/evaluation/core-concepts)。

### 任务

任务是一个函数，接收数据集条目，并在实验运行期间返回输出。

函数签名与参数见 SDK 参考：

- [Python SDK：`TaskFunction`](https://python.reference.langfuse.com/langfuse/experiment#TaskFunction)
- [JS/TS SDK：`ExperimentTask`](https://js.reference.langfuse.com/types/_langfuse_client.ExperimentTask.html)

### 评估器

评估器是一个函数，为单个数据集条目的任务输出打分。评估器接收输入、输出、预期输出和元数据，并返回一个 `Evaluation` 对象，该对象在 Langfuse 中成为一个评分。

函数签名与参数见 SDK 参考：

- [Python SDK：`EvaluatorFunction`](https://python.reference.langfuse.com/langfuse/experiment#EvaluatorFunction)
- [JS/TS SDK：`Evaluator`](https://js.reference.langfuse.com/types/_langfuse_client.Evaluator.html)

### 运行评估器

运行评估器是一个函数，评估整次实验的结果并计算聚合指标。在 Langfuse 数据集上运行时，产生的评分会挂到数据集运行上。

函数签名与参数见 SDK 参考：

- [Python SDK：`RunEvaluatorFunction`](https://python.reference.langfuse.com/langfuse/experiment#RunEvaluatorFunction)
- [JS/TS SDK：`RunEvaluator`](https://js.reference.langfuse.com/types/_langfuse_client.RunEvaluator.html)

任务与评估器的详细用法示例见[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。不使用 SDK 摄取实验追踪的说明见[通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)。

## 本地数据集

在 Langfuse v4 与当前 SDK 中，[本地数据上的实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)会出现在 **Experiments** 下，不需要托管数据集。每次任务执行还会创建一个用于调试的追踪。参见[对比实验](https://langfuse.com/docs/evaluation/experiments/compare-experiments)。
