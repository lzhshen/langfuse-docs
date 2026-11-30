---
title: Metrics API
sidebarTitle: Metrics API
description: 从 Langfuse 获取自定义指标，用于灵活的分析与报表。
---

# Metrics API

```
GET /api/public/v2/metrics
```

**Metrics API** 让你从 Langfuse 数据中获取自定义分析结果。
该端点支持指定维度、指标、过滤条件与时间粒度，从而为你的 LLM 应用构建强大的自定义报表与仪表盘。

## 你能做什么

用 Metrics API 可以：

- 聚合成本、token 用量、数据量、延迟与评分数据。
- 按支持的维度对结果分组，例如模型或追踪属性。
- 过滤数据，并分析随时间变化的趋势。
- 支撑自定义报表、仪表盘、计费与监控流程。

受支持的视图、字段、查询参数、响应结构与交互式示例，见 [v2 Metrics API 参考](https://api.reference.langfuse.com/#tag/metricsv2/GET/api/public/v2/metrics)。Python 的实用示例见 [Metrics API v2 cookbook](https://langfuse.com/guides/cookbook/example_metrics_api_v2)。

已弃用的 `GET /api/public/metrics` 与 `GET /api/public/metrics/daily` 端点及其迁移步骤，见[已弃用 API 的迁移](https://langfuse.com/faq/all/deprecated-api-migration)。

## Metrics API v2

**这个功能在哪里可用？**

| 套餐        | 可用性       |
| ----------- | ------------ |
| Hobby       | 可用         |
| Core        | 可用         |
| Pro         | 可用         |
| Enterprise  | 可用         |
| Self Hosted | Langfuse v4+ |

**数据可用性：** 来自旧版 SDK（`langfuse-python` < `4.7.0`、`langfuse-js` < `5.4.0`）或直接使用 OpenTelemetry exporter 且未发送 `x-langfuse-ingestion-version: 4` 的数据，在 v2 端点上可能最多延迟 15 分钟。升级到 [Python SDK v4.7.0+](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v3-to-v4) 或 [JS/TS SDK v5.4.0+](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v4-to-v5)，或[在你的 OTEL span exporter 上设置该请求头](https://langfuse.com/integrations/native/opentelemetry#real-time-ingestion)，即可实时看到新数据。详情见[版本与兼容性](https://langfuse.com/docs/compatibility#faq-delay)。

在自托管的 Langfuse v3 上，请改用 [Metrics API v1](https://langfuse.com/faq/all/deprecated-api-migration#metrics-v1)，参见[自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server)。

```
GET /api/public/v2/metrics
```

v2 Metrics API 的数据架构经过优化，构建在宽表 observations 之上，尽量减少每次查询的数据库开销，性能显著提升。

### 相比 v1 的关键变化

**v2 中不再提供 `traces` 视图。** 请改用 `observations` 视图，它比 v1 更快也更强。

### v2 可用的视图

| 视图                 | 说明                                                                            |
| -------------------- | ------------------------------------------------------------------------------- |
| `observations`       | 查询观测级数据，可选带上追踪级聚合                                              |
| `scores-numeric`     | 查询数值型评分                                                                  |
| `scores-categorical` | 查询分类型（字符串）评分                                                        |
| `scores-boolean`     | 查询布尔型评分；按 `booleanValue` 分组或过滤，或对 `value` 求平均得到为真的比例 |

### 行数上限

为保证性能稳定，v2 Metrics API 将每次查询的 `config.row_limit` 默认限制为 100 行。你可以在查询中自定义 `config.row_limit` 覆盖该默认值，最多 1,000 行。

### 高基数维度

`id`、`traceId`、`userId`、`sessionId` 这类维度属于高基数维度。按这些高基数字段分组开销极大，实际也很少有用。你只能在 top-N 查询中按它们分组，这类查询必须：

- 显式设置 `config.row_limit`，
- 在查询的某个指标上包含 `orderBy`，方向为 `desc`，并且
- 不设置 `timeDimension`。

示例见[按成本排序的头部用户](#示例按成本排序的头部用户)。高基数维度始终可用于过滤。

### 语义根过滤与分组

仅 v2 提供的布尔维度 `isRootObservation` 用于标识应用入口。`true` 同时包含没有父级的外层根，以及 OpenTelemetry 埋点或基础设施父级被 SDK 从导出中过滤掉的应用根。用它统计、过滤或分组应用入口，就不会漏掉后一种情况。物理根与逻辑根的区别以及追踪计数的边界情况，见[逻辑根观测](https://langfuse.com/docs/api-and-data-platform/features/public-api#logical-root-observations)。

例如，把下面的条件加入查询的 `filters` 数组，即可统计语义根：

```json
[
  {
    "column": "isRootObservation",
    "operator": "=",
    "value": true,
    "type": "boolean"
  }
]
```

### 按指标排序

按聚合指标排序时，使用返回的指标字段名，格式为 `{aggregation}_{measure}`，例如 `sum_totalCost` 对应 `{ "measure": "totalCost", "aggregation": "sum" }`。按时间维度排序时，使用返回的字段名 `time_dimension`。

### 示例：观测中使用的最贵模型

```bash
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  -G \
  --data-urlencode 'query={
    "view": "observations",
    "metrics": [{"measure": "totalCost", "aggregation": "sum"}],
    "dimensions": [{"field": "providedModelName"}],
    "filters": [],
    "fromTimestamp": "2025-12-01T00:00:00Z",
    "toTimestamp": "2025-12-16T00:00:00Z",
    "orderBy": [{"field": "sum_totalCost", "direction": "desc"}],
    "config": {"row_limit": 1000}
  }' \
  https://cloud.langfuse.com/api/public/v2/metrics
```

### 示例：按成本排序的头部用户

生产环境中 LLM 成本最高的 10 个用户。`userId` 是[高基数维度](#高基数维度)，因此查询设置了 `config.row_limit`，并按 `sum_totalCost` 降序排列。

```bash
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  -G \
  --data-urlencode 'query={
    "view": "observations",
    "metrics": [{"measure": "totalCost", "aggregation": "sum"}],
    "dimensions": [{"field": "userId"}],
    "filters": [{"column": "environment", "operator": "=", "value": "production", "type": "string"}],
    "fromTimestamp": "2025-12-01T00:00:00Z",
    "toTimestamp": "2025-12-08T00:00:00Z",
    "orderBy": [{"field": "sum_totalCost", "direction": "desc"}],
    "config": {"row_limit": 10}
  }' \
  https://cloud.langfuse.com/api/public/v2/metrics
```

```json
{
  "data": [
    { "userId": "user-17", "sum_totalCost": 0.777 },
    { "userId": "user-24", "sum_totalCost": 0.014 }
  ]
}
```
