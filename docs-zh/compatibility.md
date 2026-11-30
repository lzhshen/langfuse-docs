---
title: 版本与兼容性
description: Langfuse 服务端、SDK 与 API 版本在 Langfuse Cloud 和自托管部署中的对应关系，包含 SDK ↔ 服务端兼容性矩阵。
---

# 版本与兼容性

Langfuse 服务端、SDK 与 API 版本在 Langfuse Cloud 和自托管部署中的对应关系参考。

- [Langfuse Cloud](https://langfuse.com/changelog/2026-08-17-langfuse-v4)：自 2026 年 11 月 16 日起仅支持 v4。旧版 API、功能与数据摄取已在当天移除。
- [自托管 Langfuse](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4)：v4 自 2026 年 7 月 29 日起正式可用。Langfuse v3 的安全补丁支持持续到 2027 年 1 月。

[Langfuse v4](https://langfuse.com/docs/v4) 已正式可用：自托管部署可参照 [v3 升级到 v4 迁移指南](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4) 升级，Langfuse Cloud 自 2026 年 11 月 16 日（2026-11-16）起仅支持 v4，当天移除了剩余的旧版 API 与数据摄取路径。

**兼容性规则：** Langfuse 服务端的每个主要版本都力求支持各语言当前及上一个 SDK 主要版本。新 SDK 版本需要较新的服务端版本，因为部分功能在较旧的服务端上不可用；参见[功能可用性矩阵](#功能可用性矩阵)。

我们非常努力地遵守这条规则。v4 破坏了与旧版 SDK 的向后兼容性；完整信息参见 [Langfuse v4 页面](https://langfuse.com/docs/v4)。

| 部署                            | 版本机制如何运作                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Langfuse Cloud**              | 始终运行最新的 Langfuse 版本；服务端版本由我们管理。只有你的 SDK 版本和你调用的 API 端点需要关注；本页的自托管服务端最低版本要求不适用。破坏性移除只发生在公布的日期。                                                                                                                                                                                                                                                              |
| **自托管（OSS 与 Enterprise）** | 由你决定何时升级服务端。新能力会先在 Langfuse Cloud 上经过充分验证，再随自托管版本发布，因此 Cloud 可能领先于最新的自托管版本。SDK 主要版本需要满足[自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server) 中的最低服务端版本；破坏性移除只发生在服务端主要版本发布中（参见[版本策略](https://langfuse.com/self-hosting/upgrade/versioning) 和[升级文档](https://langfuse.com/self-hosting/upgrade)）。 |

## Langfuse 版本

Langfuse 的每个组件（服务端、SDK 与 API）都会经历以下生命周期阶段：

| 阶段                            | 含义                                                             |
| ------------------------------- | ---------------------------------------------------------------- |
| **预览（Preview）**             | 已达到可用于生产的程度，但接口或 API 设计仍可能变化的新能力。    |
| **GA**                          | 推荐并完全支持，包括安全补丁。                                   |
| **已弃用**                      | 仍然可用但已被取代；移除情况在下文矩阵中标注。请迁移到替代方案。 |
| **生命周期终止（End of life）** | 不支持，无安全补丁。                                             |

SDK 遵循[语义化版本](https://semver.org/)。新功能与缺陷修复进入最新的主要版本；尚未生命周期终止的旧主要版本只接收关键缺陷与安全修复。

## GA 版本

| 组件       | GA 版本 | 包 / 仓库                                                                                                                                                                                                                                                                               | 说明                                                                                                                                                                                                |
| ---------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 服务端     | v4      | [langfuse/langfuse](https://github.com/langfuse/langfuse/releases) <a href="https://github.com/langfuse/langfuse/releases"><img className="inline" src="https://img.shields.io/github/v/release/langfuse/langfuse?style=flat-square&label=release" alt="Langfuse server release" /></a> | [以观测为先的数据模型](https://langfuse.com/docs/v4#what-changed)；自托管 v3 的安全补丁支持持续到 2027 年 1 月 31 日，之后生命周期终止                                                              |
| Python SDK | v5      | [`langfuse`](https://pypi.org/project/langfuse/) <a href="https://pypi.org/project/langfuse/"><img className="inline" src="https://img.shields.io/pypi/v/langfuse?style=flat-square&label=pypi" alt="PyPI langfuse" /></a>                                                              | 自 v3 起基于 OpenTelemetry。需要 Python 3.11+ 以及 Langfuse Cloud 或自托管的 Langfuse v4.59.0+；参见 [v4 → v5 迁移指南](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5)。 |
| JS/TS SDK  | v6      | [`@langfuse/*`](https://www.npmjs.com/package/@langfuse/tracing) <a href="https://www.npmjs.com/package/@langfuse/tracing"><img className="inline" src="https://img.shields.io/npm/v/@langfuse/tracing?style=flat-square&label=npm" alt="NPM @langfuse/tracing" /></a>                  | 自 v4 起基于 OpenTelemetry。需要 Node.js 22+ 以及 Langfuse Cloud 或自托管的 Langfuse v4.59.0+；参见 [v5 → v6 迁移指南](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6)。      |
| 其他语言   | n/a     | [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry)                                                                                                                                                                                                                 | 任意 OTel SDK 指向 Langfuse OTel 端点                                                                                                                                                               |

## 功能可用性矩阵

Langfuse Cloud 自 2026 年 11 月 16 日（2026-11-16）起仅支持 v4。v3 列展示在此之前 Langfuse Cloud v3 支持的内容。v4 列中标记为已移除的行在当天停止工作。点击某一行查看详情。

自托管 Langfuse？请改用[自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server)；它涵盖每个服务端版本以及每个 SDK 要求的最低服务端版本。

<MatrixTable
highlightColumn={3}
filters={[
{ id: "python", label: "Python SDK", sections: ["Python"] },
{ id: "js", label: "JS/TS SDK", sections: ["JS/TS"] },
{ id: "otel", label: "OpenTelemetry", sections: ["第三方埋点"] },
{ id: "rest-api", label: "REST 接口", sections: ["读取 API"] },
{ id: "exports", label: "导出与集成", sections: ["集成与导出"] },
{ id: "evals", label: "评估", sections: ["评估"] },
]}
filterAliases={{
    "cloud-older-python": "python",
    "cloud-current-python": "python",
    "cloud-older-js": "js",
    "cloud-current-js": "js",
    "api-otel": "otel",
    "self-hosted": "all",
  }}

>

| 功能                                                                                                          | Langfuse Cloud v3（2026 年 11 月 16 日移除）         | Langfuse Cloud v4（GA）                                |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------ |
| **Python**（[升级指南](https://langfuse.com/docs/observability/sdk/upgrade-path)）                            |                                                      |                                                        |
| Python SDK v5                                                                                                 | <CompatBadge variant="none">不支持</CompatBadge>     | <CompatBadge variant="full">完全支持</CompatBadge>     |
| Python SDK v4                                                                                                 | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| Python SDK v3                                                                                                 | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="deprecated">已弃用</CompatBadge> |
| Python SDK v2                                                                                                 | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="deprecated">已弃用</CompatBadge> |
| Python SDK v1                                                                                                 | <CompatBadge variant="none">不支持</CompatBadge>     | <CompatBadge variant="none">不支持</CompatBadge>       |
| **JS/TS**（[升级指南](https://langfuse.com/docs/observability/sdk/upgrade-path)）                             |                                                      |                                                        |
| JS/TS SDK v6                                                                                                  | <CompatBadge variant="none">不支持</CompatBadge>     | <CompatBadge variant="full">完全支持</CompatBadge>     |
| JS/TS SDK v5                                                                                                  | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| JS/TS SDK v4                                                                                                  | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="deprecated">已弃用</CompatBadge> |
| JS/TS SDK v3 / v2                                                                                             | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="deprecated">已弃用</CompatBadge> |
| JS/TS SDK v1                                                                                                  | <CompatBadge variant="none">不支持</CompatBadge>     | <CompatBadge variant="none">不支持</CompatBadge>       |
| **第三方埋点**（[OpenTelemetry 文档](https://langfuse.com/integrations/native/opentelemetry)）                |                                                      |                                                        |
| OpenTelemetry<br />`/api/public/otel/v1/traces`                                                               | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| 直接评分摄取<br />`/api/public/scores`                                                                        | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| SDK 评分摄取<br />`score-create` 经由 `/api/public/ingestion`                                                 | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| 旧版追踪与观测事件<br />`/api/public/ingestion`                                                               | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="none">已移除</CompatBadge>       |
| **读取 API**（[公共 API 文档](https://langfuse.com/docs/api-and-data-platform/features/public-api)）          |                                                      |                                                        |
| Observations API v2 与 Metrics API v2<br />`/api/public/v2/...`                                               | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| Scores API v3<br />`/api/public/v3/scores`                                                                    | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| 已弃用的读取 API<br />`traces, observations, sessions, scores, metrics, dataset runs`                         | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="none">已移除</CompatBadge>       |
| **集成与导出**（[导出文档](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)） |                                                      |                                                        |
| [Blob 存储导出](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)              | <CompatBadge variant="full">追踪与观测</CompatBadge> | <CompatBadge variant="full">增强的观测</CompatBadge>   |
| [PostHog 集成](https://langfuse.com/integrations/analytics/posthog)                                           | <CompatBadge variant="full">追踪与观测</CompatBadge> | <CompatBadge variant="full">增强的观测</CompatBadge>   |
| [Mixpanel 集成](https://langfuse.com/integrations/analytics/mixpanel)                                         | <CompatBadge variant="full">追踪与观测</CompatBadge> | <CompatBadge variant="full">增强的观测</CompatBadge>   |
| 旧版导出数据源（追踪与观测）                                                                                  | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="none">已移除</CompatBadge>       |
| **评估**（[LLM-as-a-judge 文档](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)）     |                                                      |                                                        |
| 观测级评估器                                                                                                  | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="full">完全支持</CompatBadge>     |
| 追踪级评估器                                                                                                  | <CompatBadge variant="full">完全支持</CompatBadge>   | <CompatBadge variant="none">已移除</CompatBadge>       |

<CompatDetail name="Python SDK v5">

GA。需要 Langfuse v4（自托管：v4.59.0 或更高版本）。SDK 使用 v4 数据摄取请求头发送 span，并且只使用 v4 公共 API（Observations API v2、Metrics API v2、Scores API v3、Experiments API）。不包含已弃用的读取 API。参见 [Python v4 → v5 升级指南](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5)。

</CompatDetail>
<CompatDetail name="JS/TS SDK v6">

GA。需要 Langfuse v4（自托管：v4.59.0 或更高版本）。SDK 使用 v4 数据摄取请求头发送 span，并且只使用 v4 公共 API（Observations API v2、Metrics API v2、Scores API v3、Experiments API）。不包含已弃用的读取 API。参见 [JS/TS v5 → v6 升级指南](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6)。

</CompatDetail>
<CompatDetail name="Python SDK v3">

已弃用。请升级到 [Python SDK v4](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v3-to-v4)。

**限制：**

| 能力                       | Langfuse Cloud v3                  | Langfuse Cloud v4                                          |
| -------------------------- | ---------------------------------- | ---------------------------------------------------------- |
| 追踪（OpenTelemetry）      | 支持                               | 支持（数据最多延迟 15 分钟；Python SDK v4 ≥ 4.7.0 可实时） |
| 数据集与实验               | 仅数据集（实验需要 Python SDK v4） | 仅数据集（实验需要 Python SDK v4）                         |
| 公共 API 与查询（`api.*`） | 支持                               | 已弃用的读取 API 于 2026 年 11 月 16 日（2026-11-16）移除  |

</CompatDetail>
<CompatDetail name="Python SDK v2">

已弃用。请通过 [SDK 升级路径](https://langfuse.com/docs/observability/sdk/upgrade-path) 升级。

**限制：**

| 能力                       | Langfuse Cloud v3                  | Langfuse Cloud v4                                            |
| -------------------------- | ---------------------------------- | ------------------------------------------------------------ |
| 追踪（旧版批量摄取）       | 支持                               | 已于 2026 年 11 月 16 日（2026-11-16）移除；追踪摄取停止工作 |
| 评分摄取                   | 支持                               | 支持                                                         |
| 数据集与实验               | 仅数据集（实验需要 Python SDK v4） | 仅数据集（实验需要 Python SDK v4）                           |
| 公共 API 与查询（`api.*`） | 支持                               | 已弃用的读取 API 于 2026 年 11 月 16 日（2026-11-16）移除    |

</CompatDetail>
<CompatDetail name="JS/TS SDK v4">

已弃用。请升级到 [JS/TS SDK v5](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v4-to-v5)。

**限制：**

| 能力                       | Langfuse Cloud v3                 | Langfuse Cloud v4                                         |
| -------------------------- | --------------------------------- | --------------------------------------------------------- |
| 追踪（OpenTelemetry）      | 支持                              | 支持（数据最多延迟 15 分钟；JS/TS SDK v5 ≥ 5.4.0 可实时） |
| 数据集与实验               | 仅数据集（实验需要 JS/TS SDK v5） | 仅数据集（实验需要 JS/TS SDK v5）                         |
| 公共 API 与查询（`api.*`） | 支持                              | 已弃用的读取 API 于 2026 年 11 月 16 日（2026-11-16）移除 |

</CompatDetail>
<CompatDetail name="JS/TS SDK v3 / v2">

已弃用。请通过 [SDK 升级路径](https://langfuse.com/docs/observability/sdk/upgrade-path) 升级。

**限制：**

| 能力                       | Langfuse Cloud v3                 | Langfuse Cloud v4                                            |
| -------------------------- | --------------------------------- | ------------------------------------------------------------ |
| 追踪（旧版批量摄取）       | 支持                              | 已于 2026 年 11 月 16 日（2026-11-16）移除；追踪摄取停止工作 |
| 评分摄取                   | 支持                              | 支持                                                         |
| 数据集与实验               | 仅数据集（实验需要 JS/TS SDK v5） | 仅数据集（实验需要 JS/TS SDK v5）                            |
| 公共 API 与查询（`api.*`） | 支持                              | 已弃用的读取 API 于 2026 年 11 月 16 日（2026-11-16）移除    |

</CompatDetail>
<CompatDetail name="OpenTelemetry">

GA。任意 OpenTelemetry SDK 都可以导出到 OTLP 端点，该端点自 OSS [3.22.0](https://github.com/langfuse/langfuse/releases/tag/v3.22.0) 起可用。在 Langfuse v4 上，请在 span exporter 上发送 `x-langfuse-ingestion-version: 4` 请求头以实时查看数据；不发送时，数据最多可能延迟 15 分钟。（Python ≥ 4.7.0 / JS ≥ 5.4.0 的 Langfuse SDK 自动具备实时能力；自托管部署可设置 `LANGFUSE_MIGRATION_V4_NATIVE_OTEL_BEHAVIOUR=direct`，让所有 OTLP 摄取在无需请求头的情况下实时进行。）参见 [OpenTelemetry 设置指南](https://langfuse.com/integrations/native/opentelemetry)。

</CompatDetail>
<CompatDetail name="旧版追踪与观测事件">

已弃用。通过旧版批量摄取 API 发送的追踪、span 与 generation 事件在 v4 数据模型上不受支持：Langfuse Cloud 自 2026 年 11 月 16 日（2026-11-16）起不再接受这些事件，在自托管 Langfuse v4 的 `events_only` 模式下它们会被拒绝。较早的 `POST /api/public/traces`、`/spans`、`/generations` 与 `/events` 端点同样如此。请迁移到 [OpenTelemetry 数据摄取](https://langfuse.com/faq/all/deprecated-api-migration#ingestion)。

</CompatDetail>
<CompatDetail name="Observations API v2 与 Metrics API v2">

GA。需要 Langfuse v4。参见 [Observations API v2](https://langfuse.com/docs/api-and-data-platform/features/public-api#v2) 与 [Metrics API v2](https://langfuse.com/docs/metrics/features/metrics-api#v2) 文档。

- **通过 SDK：** 在 Python SDK v4+ 和 JS/TS SDK v5+ 中，这些是默认资源（`api.observations`、`api.metrics`）。在 OSS v3 上，默认资源会失败；使用 Python SDK v4 / JS/TS SDK v5 时，请改用 `api.legacy.observations_v1` / `api.legacy.metrics_v1`（Python）或 `api.legacy.observationsV1` / `api.legacy.metricsV1`（JS/TS）。
- **通过 REST：** `GET /api/public/v2/observations?fromStartTime={datetime}&toStartTime={datetime}` 与 `GET /api/public/v2/metrics?query={json}`。
- **数据新鲜度：** 来自较旧 SDK（Python < 4.7.0、JS < 5.4.0）或未发送 `x-langfuse-ingestion-version: 4` 请求头的 OTel 导出器的数据，在这些 API 上最多可能延迟 10 分钟出现。升级到 Python SDK ≥ 4.7.0 / JS SDK ≥ 5.4.0（或设置该请求头）即可获得实时数据。

</CompatDetail>
<CompatDetail name="已弃用的读取 API">

已弃用。已在 Langfuse v4 上移除，并在 2026 年 11 月 16 日（2026-11-16）于 Langfuse Cloud 上移除。[迁移指南](https://langfuse.com/faq/all/deprecated-api-migration) 是权威的逐端点映射，包含参数表与前后对比示例；它也记录了[已弃用的端点](https://langfuse.com/faq/all/deprecated-api-migration#endpoints)本身。

| 已弃用的 `GET` 端点                                         | 替代方案                                                                                                   |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/api/public/observations`, `/api/public/observations/{id}` | [Observations API v2](https://langfuse.com/faq/all/deprecated-api-migration#observations)                  |
| `/api/public/traces`, `/api/public/traces/{id}`             | [Observations API v2，按 `traceId` 过滤](https://langfuse.com/faq/all/deprecated-api-migration#traces)     |
| `/api/public/sessions`, `/api/public/sessions/{id}`         | [Observations API v2，按 `sessionId` 过滤](https://langfuse.com/faq/all/deprecated-api-migration#sessions) |
| `/api/public/scores`, `/api/public/v2/scores` (+ `/{id}`)   | [Scores API v3](https://langfuse.com/faq/all/deprecated-api-migration#scores)                              |
| `/api/public/metrics`, `/api/public/metrics/daily`          | [Metrics API v2](https://langfuse.com/faq/all/deprecated-api-migration#metrics)                            |
| `/api/public/datasets/{name}/runs` (+ `/{runName}`)         | [Experiments API](https://langfuse.com/faq/all/deprecated-api-migration#dataset-runs)                      |
| `/api/public/dataset-run-items`                             | [Experiment Items API](https://langfuse.com/faq/all/deprecated-api-migration#dataset-runs)                 |

</CompatDetail>
<CompatDetail name="追踪级评估器">

已弃用。请迁移到[观测级评估器](https://langfuse.com/faq/all/llm-as-a-judge-migration)。追踪级评估器在 v4 数据模型上不受支持；在 Langfuse Cloud 上，它们自 2026 年 11 月 16 日（2026-11-16）起停止运行。在自托管 Langfuse v4 的 `events_only` 模式下，它们将不再产生结果。

</CompatDetail>
<CompatDetail name="旧版导出数据源（追踪与观测）">

已弃用。基于旧版「追踪与观测」数据源构建的导出，已由增强的观测数据源（v4 数据模型）取代。在 Langfuse Cloud 上，2026-05-20 及之后创建的项目无法选择旧版数据源，自 2026-06-22 起无法创建新的旧版导出集成，剩余的旧版导出已于 2026 年 11 月 16 日（2026-11-16）自动切换到增强数据源。

</CompatDetail>

</MatrixTable>

## 常见问题

### 我在用 Langfuse Cloud，需要关注哪些版本？

只有你的 SDK 版本和你调用的 API 端点。Langfuse Cloud 始终运行最新的服务端版本，所以自托管的最低服务端版本要求从不适用于你。请让 SDK 保持在 GA 主要版本（Python v5、JS/TS v6）。已弃用的端点已在 2026 年 11 月 16 日（2026-11-16）移除。

### 我自托管 Langfuse v3，并升级到 Python SDK v4 / JS SDK v5，哪些功能可用？

追踪、提示词管理、数据集与评分完全可用（服务端 ≥ 3.63.0）。默认的 `api.observations` 与 `api.metrics` 资源调用需要 Langfuse v4 的 v2 端点；在把服务端升级到 v4 之前，请使用 `api.legacy.*` 资源。Python SDK v5 与 JS/TS SDK v6 需要 Langfuse v4，因此在升级服务端之前请停留在 Python SDK v4 / JS SDK v5。[自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server) 包含每个服务端版本的完整情况。

### 我的数据要过几分钟才出现在界面中，为什么？

在 v4 数据模型上，来自 Python SDK < 4.7.0、JS SDK < 5.4.0 或未发送 `x-langfuse-ingestion-version: 4` 请求头的 OTel 导出器的数据，最多可能延迟 15 分钟。升级到 Python SDK ≥ 4.7.0 / JS SDK ≥ 5.4.0（或设置该请求头）即可获得实时数据。

### 旧版 SDK 何时在 Langfuse Cloud 上停止工作？

Python SDK v2 与 JS/TS SDK v3（及更早版本）通过旧版批量摄取 API 发送追踪，该 API 自 2026 年 11 月 16 日（2026-11-16）起在 Langfuse Cloud 上移除。请立即升级到 GA SDK 主要版本；参见 [SDK 升级路径](https://langfuse.com/docs/observability/sdk/upgrade-path)。

### 升级自托管服务端会破坏我的 SDK 吗？

服务端的每个主要版本支持各语言当前及上一个 SDK 主要版本。从 v3 升级到 v4 会保持 Python SDK v3+/v4 与 JS SDK v4/v5 可用（较旧的 SDK 失去实时可见性；Python v2 / JS v3 的追踪摄取在 v4 上不受支持）。升级到 v4 后，你还可以升级到需要 Langfuse v4 的 Python SDK v5 与 JS SDK v6。升级前请查看 [自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server)。

[再问一个问题](https://langfuse.com/docs/ask-ai)
