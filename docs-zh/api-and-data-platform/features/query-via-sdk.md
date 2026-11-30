---
title: 通过 SDK 查询
sidebarTitle: 通过 SDK 查询
description: 使用高性能数据 API，通过 Python 与 JS/TS SDK 查询 Langfuse 数据。
---

# 通过 SDK 查询数据

Langfuse 是[开源的](https://langfuse.com/open-source)，用 Langfuse 追踪的数据也是开放的。你可以用 Python 与 JS/TS SDK 查询这些公开 API，而不必手写原始 HTTP 请求。

常见用例：

- 查询行级观测，用于评估流水线、少样本示例或微调数据集。
- 查询成本、用量、延迟、调用量和评分的聚合指标，用于仪表盘或计费流程。
- 用代码创建[数据集](https://langfuse.com/docs/evaluation/features/datasets)。

如果你刚接触 Langfuse，建议先熟悉 [Langfuse 数据模型](https://langfuse.com/docs/tracing-data-model)。

新数据通常在摄取后 15-30 秒内可查询，不过处理时间有时会有波动。如果遇到问题，请访问 [status.langfuse.com](https://status.langfuse.com)。

## SDK

借助 Python 与 JS/TS 的 [SDK](https://langfuse.com/docs/sdk/overview)，你可以轻松查询 API，无需自己编写 HTTP 请求。

`api` 命名空间由 Public API（OpenAPI）自动生成。方法名与 REST 资源一一对应，并支持过滤与分页。

从 Python SDK v4 和 JS/TS SDK v5 起，高性能的观测与指标 API 成为默认选项：

- `api.observations`（原 `api.observations_v_2` / `api.observationsV2`）
- `api.metrics`（原 `api.metrics_v_2` / `api.metricsV2`）

Scores API v3 在 Python SDK 中以 `api.scores_v3` 提供（`4.8.1+`），在 JS/TS SDK 中以
`api.scoresV3` 提供（`5.5.0+`）。`api.scores` 的 v2 读取已弃用；
参见[已弃用 API 的迁移](https://langfuse.com/faq/all/deprecated-api-migration#scores)。
在 Python SDK v5 和 JS/TS SDK v6 中，Scores API v3 改为 `api.scores.get_many` /
`api.scores.getMany`，`api.scores_v3` / `api.scoresV3` 被移除。

旧的 v2 别名已在 Python SDK v4 和 JS/TS SDK v5 中移除。

`api.legacy.*` 资源调用的是已弃用的端点。Langfuse Cloud 一直提供这些端点，直到 2026 年 11 月 16 日（2026-11-16）将其移除。替代方案与端点参考见
[已弃用 API 的迁移](https://langfuse.com/faq/all/deprecated-api-migration)。

Python SDK v5 和 JS/TS SDK v6 要求 Langfuse v4，且没有 `api.legacy`
命名空间。它们移除了全部三个旧资源：`api.legacy.observations_v1`
/ `api.legacy.observationsV1`（改用 `api.observations`）、
`api.legacy.metrics_v1` / `api.legacy.metricsV1`（改用 `api.metrics`），以及
`api.legacy.score_v1` / `api.legacy.scoreV1`，包括其 `create` 与
`delete` 方法（改用 `api.scores.create` 和 `api.scores.delete`）。它们还
移除了已弃用的 `api.scores` v2 读取。参见 [Python v4 →
v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5) 与 [JS/TS v5 →
v6](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6) 升级指南。

**Python SDK**

```bash
pip install langfuse
```

```python
from langfuse import get_client
langfuse = get_client()  # uses environment variables to authenticate
```

### 观测

```python
observations = langfuse.api.observations.get_many(
    trace_id="abcdef1234",
    type="GENERATION",
    limit=100,
    fields="core,basic,usage"
)
```

用 `trace_id` 获取属于单条追踪的观测。需要时，用响应中的 `parent_observation_id` 重建观测树。

### 指标

完整的查询 schema、支持的维度、过滤条件与示例，见 [Metrics API v2 文档](https://langfuse.com/docs/metrics/features/metrics-api#v2)。

```python
query = """
{
  "view": "observations",
  "metrics": [{"measure": "totalCost", "aggregation": "sum"}],
  "dimensions": [{"field": "providedModelName"}],
  "filters": [],
  "fromTimestamp": "2025-05-01T00:00:00Z",
  "toTimestamp": "2025-05-13T00:00:00Z"
}
"""

metrics = langfuse.api.metrics.metrics(query = query)
```

### 其他资源

会话：

会话没有专用端点。获取共享同一 `sessionId` 的观测，再在客户端分组（[迁移详情](https://langfuse.com/faq/all/deprecated-api-migration#sessions)）。

```python
import json

session_observations = langfuse.api.observations.get_many(
    filter=json.dumps([
        {"type": "string", "column": "sessionId", "operator": "=", "value": "chat-session-42"},
    ]),
    fields="core,basic,io",
    limit=50,
)
```

评分：

```python
# Scores API v3 (Python SDK v5+; recommended)
scores = langfuse.api.scores.get_many(id="ScoreId")

# Scores API v3 (Python SDK 4.8.1+ on v4)
scores = langfuse.api.scores_v3.get_many_v3(id="ScoreId")

# Scores API v2 (Python SDK v4 only; deprecated, sunset date: Nov 16, 2026)
scores = langfuse.api.scores.get_many(score_ids="ScoreId")
```

要把现有的 v2 评分读取迁移到 v3，参见[已弃用 API 的迁移](https://langfuse.com/faq/all/deprecated-api-migration#scores)。

提示词：

获取提示词请参考[提示词管理文档](https://langfuse.com/docs/prompt-management/get-started)。

数据集：

```python
# Namespaces:
# - langfuse.api.datasets.*
# - langfuse.api.dataset_items.*
# - langfuse.api.experiments.* (Python SDK 4.13.1+)
```

#### 异步等价写法

```python
# All endpoints are also available as async under `async_api`:
observations = await langfuse.async_api.observations.get_many(
    trace_id="abcdef1234",
    limit=100,
    fields="core,basic,usage",
)
metrics = await langfuse.async_api.metrics.metrics(query = query)
```

行级观测的过滤、字段选择与游标分页，见 [Observations API v2 文档](https://langfuse.com/docs/api-and-data-platform/features/public-api#v2)。

**JS/TS SDK**

`langfuse.api` 上的方法由 API 参考自动生成，覆盖所有实体。你可以通过 Intellisense 探索更多实体

```bash
npm install @langfuse/client
```

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
```

### 观测

```ts
const observations = await langfuse.api.observations.getMany({
  traceId: "abcdef1234",
  type: "GENERATION",
  limit: 100,
  fields: "core,basic,usage",
});
```

用 `traceId` 获取属于单条追踪的观测。需要时，用响应中的 `parentObservationId` 重建观测树。

行级观测的过滤、字段选择与游标分页，见 [Observations API v2 文档](https://langfuse.com/docs/api-and-data-platform/features/public-api#v2)。

### 指标

完整的查询 schema、支持的维度、过滤条件与示例，见 [Metrics API v2 文档](https://langfuse.com/docs/metrics/features/metrics-api#v2)。

```ts
const query = {
  view: "observations",
  metrics: [{ measure: "totalCost", aggregation: "sum" }],
  dimensions: [{ field: "providedModelName" }],
  filters: [],
  fromTimestamp: "2025-05-01T00:00:00Z",
  toTimestamp: "2025-05-13T00:00:00Z",
};

const metrics = await langfuse.api.metrics.metrics({
  query: JSON.stringify(query),
});
```

### 其他资源

会话：

会话没有专用端点。获取共享同一 `sessionId` 的观测，再在客户端分组（[迁移详情](https://langfuse.com/faq/all/deprecated-api-migration#sessions)）。

```ts
const sessionObservations = await langfuse.api.observations.getMany({
  filter: JSON.stringify([
    {
      type: "string",
      column: "sessionId",
      operator: "=",
      value: "chat-session-42",
    },
  ]),
  fields: "core,basic,io",
  limit: 50,
});
```

评分：

```ts
// Scores API v3 (JS/TS SDK v6+; recommended)
const scoresV3 = await langfuse.api.scores.getMany();

// Scores API v3 (JS/TS SDK 5.5.0+ on v5)
const scoresV3Legacy = await langfuse.api.scoresV3.getManyV3();

// Scores API v2 (JS/TS SDK v5 only; deprecated, sunset date: Nov 16, 2026)
const scores = await langfuse.api.scores.getMany();
```

要把现有的 v2 评分读取迁移到 v3，参见[已弃用 API 的迁移](https://langfuse.com/faq/all/deprecated-api-migration#scores)。

提示词：

获取提示词请参考[提示词管理文档](https://langfuse.com/docs/prompt-management/get-started)。

数据集：

```ts
// Namespaces:
// - langfuse.api.datasets.*
// - langfuse.api.datasetItems.*
// - langfuse.api.experiments.* (JS/TS SDK 5.10.0+)
```

通过 `langfuse.api` 上的 Intellisense 探索更多实体。

## 相关资源

- 要把现有的追踪或观测读取迁移到 v2，见 [Observations API v2](https://langfuse.com/docs/api-and-data-platform/features/public-api#v2)。
- 要把现有的评分读取迁移到 v3，见[已弃用 API 的迁移](https://langfuse.com/faq/all/deprecated-api-migration#scores)。
- 要把现有的指标查询迁移到 v2，见 [Metrics API v2](https://langfuse.com/docs/metrics/features/metrics-api#v2)。
- 大规模数据导出（例如，用于微调或分析的全部追踪）建议使用 [Blob Storage 导出](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)，按计划自动把数据同步到 S3、GCS 或 Azure，而不是在 API 上不断翻页。
- 要在 Langfuse UI 中手动导出筛选后的数据，见[从 UI 导出](https://langfuse.com/docs/api-and-data-platform/features/export-from-ui)。
