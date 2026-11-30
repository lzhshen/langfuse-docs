---
title: 公共 API
sidebarTitle: 公共 API
description: Langfuse 的全部数据与功能都可以通过 API 使用。本指南介绍认证、追踪（trace）摄取，以及读取观测（observation）、评分和实验数据的方法。
---

# 公共 API

Langfuse 是开放的，可以通过自定义工作流与集成来扩展。Langfuse 的全部数据与功能都可以通过 API 使用。

API 分为 3 组：

- 本页 → 项目级 API：在项目内对追踪、评估、提示词、配置做 CRUD
- [组织级 API](https://langfuse.com/docs/administration/scim-and-org-api)：预置项目、用户（SCIM）与权限
- [实例管理 API](https://langfuse.com/self-hosting/administration/instance-management-api)：在自托管安装上管理组织

## API 参考

本页讲解概念与工作流。每个端点的完整请求与响应契约——参数、schema 与可交互示例——见 API 参考：

- API 参考：https://api.reference.langfuse.com
- OpenAPI 规范：https://cloud.langfuse.com/generated/api/openapi.yml（组织 API：https://cloud.langfuse.com/generated/organizations-api/openapi.yml）
- 自托管：运行 Langfuse v4.36.0 或更高版本的每个实例都会在 `/api/openapi.yaml` 提供自己的规范，并在 `/api/docs` 提供可交互的参考

## 快速开始

<Steps>

### 获取凭据

公钥与密钥可在 Langfuse 项目设置中获取。

### 选择区域基础 URL

**路径**

```
/api/public
```

**Cloud 美国**

```
https://us.cloud.langfuse.com/api/public
```

**Cloud 欧盟**

```
https://cloud.langfuse.com/api/public
```

**Cloud 日本**

```
https://jp.cloud.langfuse.com/api/public
```

**HIPAA 美国**

```
https://hipaa.cloud.langfuse.com/api/public
```

### 发送带认证的请求

示例：

```bash
curl -u public-key:secret-key https://cloud.langfuse.com/api/public/projects
```

### 理解返回结果

请求成功时会返回与你的 API 密钥关联的项目：

```json
{
  "data": [
    {
      "id": "clxxxx",
      "name": "My Project",
      "organization": {
        "id": "clyyyy",
        "name": "My Org"
      }
    }
  ]
}
```

后续的公共 API 调用沿用同一组凭据和区域基础 URL。

</Steps>

## 通过 SDK 访问

Langfuse 的 [Python SDK](https://langfuse.com/docs/observability/sdk/overview) 与 [JS/TS SDK](https://langfuse.com/docs/observability/sdk/overview) 都为公共 REST API 提供了强类型封装，方便你直接调用。两个 SDK 中都可以通过 Langfuse 客户端实例上的 `api` 属性访问这些 API 方法。

你可以用编辑器的智能提示浏览 API 方法及其参数。更多示例见[通过 SDK 查询](https://langfuse.com/docs/api-and-data-platform/features/query-via-sdk)。

从 Python SDK v4 和 JS/TS SDK v5 起，高性能的 observations 与 metrics 资源成为默认项：`api.observations` 和 `api.metrics`。
Scores API v3 可用作 `api.scores_v3`（Python SDK `4.8.1+`）与
`api.scoresV3`（JS/TS SDK `5.5.0+`）；`api.scores` 的 v2 读取方式已弃用
（见[迁移指南](https://langfuse.com/faq/all/deprecated-api-migration#scores)）。已弃用的 v1
资源移到 `api.legacy.*` 下（Python：`*_v1`，JS/TS：`*V1`）。Python
SDK v5 与 JS/TS SDK v6 不再有 `api.legacy` 命名空间：旧的
observations 与 metrics 读取资源，以及 `api.legacy.score_v1` /
`api.legacy.scoreV1`（包括 `create` 与 `delete`）都已移除，`api.scores` 的
v2 读取方式同样移除。在这些版本中，`api.scores` 承载全部评分
端点：`api.scores.get_many` / `api.scores.getMany` 读取 Scores API v3，
与 `create` 和 `delete` 并列，而 `api.scores_v3` / `api.scoresV3` 已
移除。请改用 `api.observations`、`api.metrics` 和 `api.scores`。

Observations API v2 与 Metrics API v2 在 Langfuse Cloud 和自托管
Langfuse v4 上可用。在自托管 Langfuse v3 上，请使用 `api.legacy.*`
资源。见[版本与兼容性](https://langfuse.com/docs/compatibility#sdk-server)。

读取 [提示词](https://langfuse.com/docs/prompts/get-started#use-prompt) 时，请使用 Langfuse 客户端上的 `get_prompt`（Python）/ `prompt.get`（JS/TS）方法，以便获得客户端缓存、自动重试与回退能力。

**Python SDK**

使用 [Python SDK](https://langfuse.com/docs/observability/sdk/overview) 时：

```python
from langfuse import get_client

langfuse = get_client()

# Retrieve row-level observations via Observations API v2
observations = langfuse.api.observations.get_many(
    trace_id="trace-id",
    fields="core,basic,usage",
    limit=100,
)

# Retrieve aggregates via Metrics API v2
metrics = langfuse.api.metrics.metrics(query="""
{
  "view": "observations",
  "metrics": [{"measure": "totalCost", "aggregation": "sum"}],
  "dimensions": [{"field": "providedModelName"}],
  "filters": [],
  "fromTimestamp": "2025-05-01T00:00:00Z",
  "toTimestamp": "2025-05-13T00:00:00Z"
}
""")

# explore more endpoints via Intellisense
langfuse.api.*
await langfuse.async_api.*
```

**JS/TS SDK**

```ts
import { LangfuseClient } from '@langfuse/client';

const langfuse = new LangfuseClient();

// Retrieve row-level observations via Observations API v2
const observations = await langfuse.api.observations.getMany({
  traceId: "trace-id",
  fields: "core,basic,usage",
  limit: 100,
});

// Retrieve aggregates via Metrics API v2
const metrics = await langfuse.api.metrics.metrics({
  query: JSON.stringify({
    view: "observations",
    metrics: [{ measure: "totalCost", aggregation: "sum" }],
    dimensions: [{ field: "providedModelName" }],
    filters: [],
    fromTimestamp: "2025-05-01T00:00:00Z",
    toTimestamp: "2025-05-13T00:00:00Z"
  })
});

// explore more endpoints via Intellisense
langfuse.api.*
```

**Java SDK**

在 `pom.xml` 中加入以下内容即可安装 Langfuse：

```xml
<dependencies>
  <dependency>
    <groupId>com.langfuse</groupId>
    <artifactId>langfuse-java</artifactId>
    <version>0.0.1-SNAPSHOT</version>
  </dependency>
</dependencies>

<repositories>
  <repository>
    <id>github</id>
    <name>GitHub Package Registry</name>
    <url>https://maven.pkg.github.com/langfuse/langfuse-java</url>
  </repository>
</repositories>
```

初始化并使用 Java SDK：

```java
import com.langfuse.client.LangfuseClient;
import com.langfuse.client.resources.prompts.types.PromptMetaListResponse;
import com.langfuse.client.core.LangfuseClientApiException;

LangfuseClient client = LangfuseClient.builder()
  .url("https://cloud.langfuse.com") // 🇪🇺 EU data region
  // Other Langfuse data regions:
  // .url("https://us.cloud.langfuse.com") // 🇺🇸 US
  // .url("https://jp.cloud.langfuse.com") // 🇯🇵 Japan
  // .url("https://hipaa.cloud.langfuse.com") // ⚕️ HIPAA
  // .url("http://localhost:3000") // 🏠 Local deployment
  .credentials("pk-lf-...", "sk-lf-...")
  .build();

try {
  PromptMetaListResponse prompts = client.prompts().list();
} catch (LangfuseClientApiException error) {
  System.out.println(error.getBody());
  System.out.println(error.getStatusCode());
}
```

## 通过 API 摄取追踪

OpenTelemetry 端点是受支持的追踪摄取途径。旧的
Ingestion API 已弃用，并将在 2026 年 11 月 16 日（2026-11-16）于 Langfuse Cloud 上停止服务；在自托管 v4 上，一旦你运行
默认的 `events_only` 写入模式，它就不再可用。请现在就切换到 OpenTelemetry 端点。
按[自定义摄取迁移
指南](https://langfuse.com/integrations/native/opentelemetry/migration-to-v4)把旧事件
映射为符合 v4 的 OTEL span。本次弃用涉及追踪与
观测事件。当前 SDK 的评分辅助方法会把 `score-create` 事件发送到
同一端点；这些事件在切换后仍然受支持。

- [OpenTelemetry 追踪摄取端点](https://api.reference.langfuse.com/#tag/opentelemetry/POST/api/public/otel/v1/traces) 实现了用于追踪摄取的 OTLP/HTTP 规范，为 Langfuse Observability 提供原生 OpenTelemetry 集成。
- （2026 年 11 月 16 日起停止服务）[Ingestion API](https://langfuse.com/faq/all/deprecated-api-migration#ingestion) 允许通过 API 摄取追踪。

## 通过 API 读取数据

对于新的数据提取工作流，请使用下面这些高性能读取 API。它们都围绕游标分页与按需字段读取设计，让你只取需要的列。

| 要读取的内容                                                                                                               | 使用的 API                                                                  |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 行级[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)（span、generation、event） | [Observations API v2](#observations-api-v2)                                 |
| 评分数据（评估、标注、通过 API 摄取）                                                                                      | [Scores API v3](#scores-api-v3)                                             |
| 实验运行与条目                                                                                                             | [Experiments API](#experiments-api)                                         |
| 聚合分析（成本、用量、延迟、流量）                                                                                         | [Metrics API v2](https://langfuse.com/docs/metrics/features/metrics-api#v2) |

已弃用的追踪、观测、评分与指标读取 API 及其迁移步骤记录在[已弃用 API 迁移](https://langfuse.com/faq/all/deprecated-api-migration)中。请始终带上限定的时间范围（例如 `fromStartTime`/`toStartTime`），以保证每次请求足够快。

### Observations API v2

**此功能在哪些版本可用？**

| 方案       | 可用性       |
| ---------- | ------------ |
| Hobby      | 可用         |
| Core       | 可用         |
| Pro        | 可用         |
| Enterprise | 可用         |
| 自托管     | Langfuse v4+ |

为自定义工作流、评估流水线和分析读取[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)数据（span、generation、event）。如果需要聚合指标（总成本、token 数、按用户、模型或时间分组的追踪量），请使用 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api)，而不要自己拉取原始行再聚合。

```
GET /api/public/v2/observations
```

**数据可用性：** 来自旧版 SDK（`langfuse-python` < `4.7.0`、`langfuse-js` < `5.4.0`）或未发送 `x-langfuse-ingestion-version: 4` 的直接 OpenTelemetry 导出器的数据，在 v2 端点上最多可能延迟 15 分钟。升级到 [Python SDK v4.7.0+](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v3-to-v4) 或 [JS/TS SDK v5.4.0+](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v4-to-v5)，或者[在你的 OTEL span 导出器上设置该请求头](https://langfuse.com/integrations/native/opentelemetry#real-time-ingestion)，即可实时看到新数据。详情见[版本与兼容性](https://langfuse.com/docs/compatibility#faq-delay)。

在自托管 Langfuse v3 上，请改用 v1 Observations API（`GET /api/public/observations`）；见[自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server)。

v2 Observations API 针对高性能读取重新设计，尽量降低 Langfuse 每次查询的工作量。完整的参数与响应 schema 见 [v2 Observations API 参考](https://api.reference.langfuse.com/#tag/observations/GET/api/public/v2/observations)。

#### 从旧的追踪与观测读取方式升级

[迁移指南](https://langfuse.com/faq/all/deprecated-api-migration)把每个已弃用的读取端点（`/api/public/traces`、`/api/public/observations`、`/api/public/sessions`、...）映射到它的 v2 替代方案，并给出参数映射与前后对比示例。请始终带上 `fromStartTime` 与 `toStartTime`，让每次请求都有边界。

v2 Observations API 返回的是观测行，而不是完整的追踪对象。需要还原追踪活动时，请按 `traceId` 对行分组；需要带 `traceName`、`traceRelease` 或 `traceVersion` 这类追踪级维度做聚合报表时，请使用 [Metrics API v2](https://langfuse.com/docs/metrics/features/metrics-api#v2)。v2 没有按 ID 查询的路由；要查单个观测，请改为传入一个 URL 编码的 `filter` 条件，作用在 `id` 列上。

#### 逻辑根观测

v2 API 区分物理父子关系与逻辑根状态：

- `parentObservationId` 标识物理父观测。空值匹配没有物理父观测的观测。
- 当观测没有物理父观测，或 SDK 显式把它标记为应用根时，`isRootObservation` 为 `true`。

因此，一个应用根观测可以同时具有 `isRootObservation: true` 和非空的 `parentObservationId`。想取应用根时用 `isRootObservation`；需要查询物理观测树时用 `parentObservationId`。

逻辑根过滤假设每个追踪只导出一个应用根。如果某个追踪在本项目中没有导出的根——例如它的根位于另一个服务——`isRootObservation = true` 就匹配不到它；需要完整的追踪计数时请按 `traceId` 分组。匹配到多个根说明集成有问题。

#### 按需字段读取

v2 API 不会在每行返回所有列，你可以用逗号分隔的字符串只请求需要的字段组：

```
?fields=core,basic,usage
```

| 字段组          | 字段                                                                                                                   |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `core`          | 始终包含：id、traceId、startTime、endTime、projectId、parentObservationId、type                                        |
| `basic`         | name、level、statusMessage、version、environment、bookmarked、public、userId、sessionId、isRootObservation             |
| `time`          | completionStartTime、createdAt、updatedAt                                                                              |
| `io`            | input、output                                                                                                          |
| `metadata`      | metadata                                                                                                               |
| `model`         | model、internalModelId、modelParameters                                                                                |
| `usage`         | usageDetails、inputUsage、outputUsage、totalUsage、costDetails、inputCost、outputCost、totalCost、usagePricingTierName |
| `prompt`        | promptId、promptName、promptVersion                                                                                    |
| `metrics`       | latency、timeToFirstToken                                                                                              |
| `trace_context` | tags、release、traceName                                                                                               |

未指定 `fields` 时，默认返回 `core` 与 `basic`。未请求的字段组中的字段在响应里是**缺失**的，而不是 `null`。例外是 `modelId`、`inputPrice`、`outputPrice` 和 `totalPrice`：它们始终存在，但只有在选择 `model` 组时才会填充。为保留小数精度，`inputPrice`、`outputPrice` 和 `totalPrice` 以**字符串**返回（例如 `"0.000005"`），请在流水线中把它们转换为数值类型。

v2 API 还把 I/O 作为原始字符串返回，而不再总是解析为 JSON；需要时请在你的流水线中解析。（`parseIoAsJson` 参数已弃用：省略它或设为 `false`；设为 `true` 会返回 `400`。）

#### 查询参数与过滤器

请求需要一个对追踪有读权限的 API 密钥。请用 `fromStartTime` 与 `toStartTime` 为每次请求划定范围。固定参数覆盖常见场景：

| 参数                  | 类型                    | 匹配                                                                                                        |
| --------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `fromStartTime`       | ISO 8601 日期时间       | `startTime >=` 该值                                                                                         |
| `toStartTime`         | ISO 8601 日期时间       | `startTime <` 该值                                                                                          |
| `traceId`             | 字符串                  | 某个追踪下的观测                                                                                            |
| `name`                | 字符串                  | 精确匹配观测名称                                                                                            |
| `type`                | 枚举                    | `GENERATION`、`SPAN`、`EVENT`、`AGENT`、`TOOL`、`CHAIN`、`RETRIEVER`、`EVALUATOR`、`EMBEDDING`、`GUARDRAIL` |
| `level`               | 枚举                    | `DEBUG`、`DEFAULT`、`WARNING`、`ERROR`                                                                      |
| `userId`, `sessionId` | 字符串                  | 精确匹配追踪的用户或会话                                                                                    |
| `environment`         | 字符串、可重复          | 给定环境中任意一个                                                                                          |
| `version`             | 字符串                  | 精确匹配                                                                                                    |
| `parentObservationId` | 字符串                  | 物理父观测；空值匹配没有父观测的观测                                                                        |
| `isRootObservation`   | `true` / `false`        | 逻辑根状态，见[上文](#逻辑根观测)                                                                           |
| `fields`              | 逗号分隔的字段组        | 要返回哪些[字段组](#按需字段读取)                                                                           |
| `expandMetadata`      | 逗号分隔的键            | 需要完整返回的 metadata 键（其余值会被截断到 200 个字符）                                                   |
| `limit`, `cursor`     | 整数（≤ 1,000）、字符串 | [分页](#基于游标的分页)                                                                                     |

其余条件——标签、成本、延迟、token 数、模型、提示词、输入/输出文本、按 key 查 metadata、取反以及多值匹配——都走 `filter` 参数：一个 URL 编码的 JSON 条件数组，其列与运算符与 Langfuse UI 中过滤栏所用的一致。`filter` 中针对某个字段的条件会替代该字段的固定参数；其余固定参数仍然生效。`startTime` 条件会同时替代 `fromStartTime` 与 `toStartTime`。

每个条件的结构是 `{"type", "column", "operator", "value"}`（metadata 还要加 `"key"`）。列包括 `id`、`type`、`name`、`traceId`、`traceName`、`startTime`、`endTime`、`environment`、`level`、`statusMessage`、`version`、`userId`、`sessionId`、`isRootObservation`、`tags`、`latency`、`timeToFirstToken`、`tokensPerSecond`、`inputTokens`、`outputTokens`、`totalTokens`、`inputCost`、`outputCost`、`totalCost`、`model`、`promptName`、`promptVersion`、`input`、`output` 和 `metadata`。运算符取决于条件类型：

| `type`          | 运算符                                                                                                                 | 典型列                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `string`        | `=`, `contains`, `does not contain`, `starts with`, `ends with`, `is not empty`                                        | `name`, `traceName`, `userId`, `sessionId`, `model`, … |
| `stringOptions` | `any of`, `none of`                                                                                                    | `type`, `level`, `environment`, `promptName`           |
| `arrayOptions`  | `any of`, `none of`, `all of`                                                                                          | `tags`                                                 |
| `number`        | `=`, `>`, `<`, `>=`, `<=`                                                                                              | `latency`, `totalCost`, `totalTokens`, …               |
| `datetime`      | `>`, `<`, `>=`, `<=`                                                                                                   | `startTime`, `endTime`                                 |
| `boolean`       | `=`, `<>`                                                                                                              | `isRootObservation`                                    |
| `stringObject`  | `=`, `contains`, `does not contain`, `starts with`, `ends with`, `is set`, `is not set`，并用 `key` 指定 metadata 字段 | `metadata`                                             |
| `numberObject`  | `=`, `>`, `<`, `>=`, `<=`，并用 `key` 指定 metadata 字段                                                               | `metadata`                                             |
| `null`          | `is null`, `is not null`                                                                                               | 任意可为空的列                                         |

每一列只接受下面列出的条件类型与取值格式；其他情况返回 `400`。

- `number` 的值必须是 JSON 数字：`"value": 0.5`，而不是 `"value": "0.5"`。
- 在观测列表端点上（`GET /api/public/v2/observations` 与 `GET /api/public/observations`），`metadata` 接受 `stringObject` 与 `numberObject`；`booleanObject` 与 `categoryOptions` 会被拒绝。`numberObject` 把值作为数字比较，例如 `{"type":"numberObject","column":"metadata","key":"retries","operator":">=","value":3}`；键缺失或值不是数字的观测不会匹配。布尔值按字符串比较，因此用 `stringObject`、`=` 和字符串值来匹配，例如 `{"type":"stringObject","column":"metadata","key":"cached","operator":"=","value":"true"}`。
- `input` 与 `output` 只接受 `string` 类型（不接受 `stringOptions` 或 `null`），并支持 `=` 或 `matches`（全文检索）。`contains`、`starts with`、`ends with` 这类子串运算符，只有在同一请求里还带有 `=` 或 `matches` 条件、且作用在 `input` 或 `output` 上时才生效；单独使用会被拒绝。

没有固定的 `tags` 参数：用 `{"type":"arrayOptions","column":"tags","operator":"any of","value":["prod"]}` 过滤标签。过滤栏中的表达式，例如 _name does not contain "healthcheck"_，会转换为：

```bash
curl -G \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  "https://cloud.langfuse.com/api/public/v2/observations" \
  --data-urlencode 'fromStartTime=2025-12-15T00:00:00Z' \
  --data-urlencode 'toStartTime=2025-12-16T00:00:00Z' \
  --data-urlencode 'filter=[{"type":"string","column":"name","operator":"does not contain","value":"healthcheck"}]'
```

按类型划分的完整列与运算符清单，见 [API 参考](https://api.reference.langfuse.com/#tag/observations/GET/api/public/v2/observations) 中 `filter` 参数下的说明。

#### 基于游标的分页

v2 API 不使用基于偏移量的页码，而是用游标分页，以便在大数据集上保持稳定的性能：

1. 先用 `limit` 参数发起第一次请求（默认 50，最大 1,000，比 v1 的上限 100 有所提高）。
2. 如果还有更多结果，响应会包含 `cursor`，它位于 `meta` 对象中。
3. 在下一次请求中通过 `cursor` 参数传入这个游标，从上次中断的位置继续。
4. 重复直到不再返回 `cursor`（或 `meta.cursor` 为 `null`）——此时已到末尾。

`limit` 是上限。一页可能包含更少的观测，甚至为空，
而 `meta.cursor` 仍然存在。即使 `data` 为空也请继续使用游标；
页面长度并不代表已经读完。

结果始终按 `startTime` 降序排列（最新的在前）。

在 Langfuse Cloud 上，请求计入组织级的 API 总速率限制（见 [API 限制 FAQ](https://langfuse.com/faq/all/api-limits)）。自托管实例没有强制速率限制。

#### 示例

读取某个追踪的观测，然后用返回的游标翻页：

```bash
# Fetch a page for one trace
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  "https://cloud.langfuse.com/api/public/v2/observations?fields=core,basic,usage&traceId=your-trace-id&limit=100"

# Response includes: "meta": { "cursor": "eyJsYXN0..." }
# Pass it back to fetch the next page
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  "https://cloud.langfuse.com/api/public/v2/observations?fields=core,basic,usage&traceId=your-trace-id&limit=100&cursor=eyJsYXN0..."
```

用一等查询参数过滤逻辑根：

```bash
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  "https://cloud.langfuse.com/api/public/v2/observations?isRootObservation=true&fromStartTime=2025-12-15T00:00:00Z&toStartTime=2025-12-16T00:00:00Z"
```

高级的 `filter` 参数也支持同一字段，使用 boolean 的 `=` 与 `<>` 运算符，例如 URL 编码后的 JSON 值 `[{"type":"boolean","column":"isRootObservation","operator":"=","value":true}]`。

### Scores API v3

**此功能在哪些版本可用？**

| 方案       | 可用性             |
| ---------- | ------------------ |
| Hobby      | 可用               |
| Core       | 可用               |
| Pro        | 可用               |
| Enterprise | 可用               |
| 自托管     | Langfuse v3.179.0+ |

为自定义工作流、评估流水线和分析读取评分数据（评估、标注以及通过 API 摄取的评分）。如果需要聚合评分指标（例如按追踪名称、用户或时间分组的平均分），请改用 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api)。

```
GET /api/public/v3/scores
```

本节讲读取评分。评分通过 `POST /api/public/scores` 或 SDK 辅助方法创建；见[通过 API/SDK 写入评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)。完整的参数与响应 schema 见 [v3 Scores API 参考](https://api.reference.langfuse.com/#tag/scores/GET/api/public/v3/scores)。

#### `value` 字段

每个评分只携带一个带类型的 `value`。其类型由评分的 `dataType` 决定：

| `dataType`    | `value` 类型 | 说明                 |
| ------------- | ------------ | -------------------- |
| `NUMERIC`     | number       |                      |
| `BOOLEAN`     | boolean      |                      |
| `CATEGORICAL` | string       | 类别值               |
| `TEXT`        | string       |                      |
| `CORRECTION`  | string       | 没有修正时为空字符串 |

如果你的流水线要处理混合类型的评分，请按 `dataType` 分支。

#### 按需字段读取

响应始终包含精简的核心字段（`id`、`projectId`、`name`、`value`、`dataType`、`source`、`timestamp`、`environment`、`createdAt`、`updatedAt`）；其他字段组通过逗号分隔的 `fields` 参数按需开启（未知的组名返回 HTTP 400）：

```
?fields=details,subject,annotation
```

| 字段组       | 字段                                  |
| ------------ | ------------------------------------- |
| core         | 始终包含（见上文）                    |
| `details`    | comment、configId、metadata           |
| `subject`    | subject（评分所附加到的实体，见下文） |
| `annotation` | authorUserId、queueId                 |

#### `subject` 对象

每个评分只附加到一个实体。请求 `subject` 字段组即可看到是哪一个；它按 `kind` 区分：

```json
{ "kind": "observation", "id": "obs-1", "traceId": "trace-1" }
```

- `kind: "trace"`：`id` 是追踪 ID
- `kind: "observation"`：`id` 是观测 ID，并包含父级 `traceId`
- `kind: "session"`：`id` 是会话 ID
- `kind: "experiment"`：`id` 是数据集实验 ID

#### 过滤

- **多值过滤：** 多数过滤参数接受逗号分隔的列表（`id`、`name`、`source`、`dataType`、`environment`、`configId`、`queueId`、`authorUserId`、`traceId`、`sessionId`、`observationId`、`experimentId`）。同一参数内的取值为 OR 关系，参数之间为 AND 关系：`name=hallucination,toxicity&source=EVAL` 返回名称为 `hallucination` 或 `toxicity` 的评估评分。
- **取值过滤：** 精确匹配用 `value`（逗号分隔，且要求 `dataType` 为单一的 `NUMERIC`、`BOOLEAN` 或 `CATEGORICAL`）；数值范围（含边界）用 `valueMin`/`valueMax`（要求 `dataType=NUMERIC`）。
- **互斥关系：** `traceId`、`sessionId` 与 `experimentId` 互斥。`observationId` 需要配合 `traceId`，因为观测 ID 的作用域是一个追踪。
- **枚举不区分大小写：** `source` 与 `dataType` 接受任意大小写（`numeric` 与 `NUMERIC` 等价）。
- **时间戳边界：** `fromTimestamp` 包含边界，`toTimestamp` 不包含边界。

非法的过滤组合会返回 HTTP 400，而不会被静默忽略。分页基于游标（默认 50，最大 100）；把返回的 `meta.cursor` 连同相同的过滤参数一起传回，即可取下一页。如果要定期把全量数据导出到数据仓库，请使用[定时 Blob 存储导出](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)，而不要通过 API 翻页。

#### 示例

按数值区间取出不合格的评估评分：

```bash
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  "https://cloud.langfuse.com/api/public/v3/scores?name=hallucination,toxicity&dataType=NUMERIC&valueMax=0.5"
```

读取指定追踪的评分，并包含它们附加到的对象：

```bash
curl \
  -H "Authorization: Basic <BASIC AUTH HEADER>" \
  "https://cloud.langfuse.com/api/public/v3/scores?traceId=trace-1,trace-2&fields=details,subject"
```

生成的 SDK 客户端暴露同一个端点：Python SDK v5+ 中的 `api.scores.get_many`，JS/TS SDK v6+ 中的 `api.scores.getMany`（更早版本为 `api.scores_v3.get_many_v3` / `api.scoresV3.getManyV3`）；见[通过 SDK 查询](https://langfuse.com/docs/api-and-data-platform/features/query-via-sdk)。创建评分使用另外的 SDK 辅助方法（例如 Python 的 `create_score`）；这个客户端只用于读取。

### Experiments API

**此功能在哪些版本可用？**

| 方案       | 可用性       |
| ---------- | ------------ |
| Hobby      | 可用         |
| Core       | 可用         |
| Pro        | 可用         |
| Enterprise | 可用         |
| 自托管     | Langfuse v4+ |

为分析、评估流水线、notebook 和 CI/CD 工作流读取实验数据。实验是你的应用针对测试数据的一次运行；每个实验条目代表一个输入、它的期望输出，以及你的应用实际产生的输出。完整的请求与响应契约见 [Experiments API 参考](https://api.reference.langfuse.com/#tag/experiments)。

| 如果你的需求是                                        | 使用                                                                                                                                                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 运行实验并摄取实验数据                                | [Experiment runner SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) 或[通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry) |
| 列出实验运行及其汇总                                  | `GET /api/public/experiments?fromStartTime=2026-01-01T00:00:00Z`                                                                                                                                              |
| 读取实验条目及其输入、输出、期望输出、metadata 与评分 | `GET /api/public/experiment-items?fromStartTime=2026-01-01T00:00:00Z`                                                                                                                                         |
| 读取某个条目的完整追踪与观测树                        | [Observations API v2](#observations-api-v2)，使用该条目的 `traceId`                                                                                                                                           |
| 独立查询评估评分                                      | [Scores API v3](#scores-api-v3)                                                                                                                                                                               |

实验端点支持过滤、游标分页和可选的响应字段；可用的过滤条件与响应字段见 [Experiments API 参考](https://api.reference.langfuse.com/#tag/experiments)。

实验级评分汇总整次运行，而条目级与追踪级评分评估单个实验条目。Experiments API 在各自的响应中返回这两个层级；当评分是你要查询的主要数据时，[Scores API v3](#scores-api-v3) 更合适。要了解数据集、实验、条目、追踪、观测与评分之间的关系，见[实验数据模型](https://langfuse.com/docs/evaluation/experiments/data-model)。

## 备选方案

你也可以通过以下方式导出数据：

- [通过 SDK 查询](https://langfuse.com/docs/api-and-data-platform/features/query-via-sdk) - 同一批端点的强类型 Python 与 JS/TS 封装
- [UI](https://langfuse.com/docs/api-and-data-platform/features/export-from-ui) - 从 Langfuse UI 手动批量导出
- [Blob 存储](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage) - 定时自动导出到云存储

## 常见问题

- [Langfuse API 有哪些限制？](https://langfuse.com/faq/all/api-limits)
- [我可以创建只读或限定范围的 API 密钥吗？](https://langfuse.com/faq/all/read-only-api-keys)
- [Langfuse API 中的多个过滤条件是如何组合的？](https://langfuse.com/faq/all/public-api-filter-combination)
- [如何导出单个追踪或会话？](https://langfuse.com/faq/all/export-single-trace-or-session)
- [如何列出带有特定标签的提示词？](https://langfuse.com/faq/all/list-prompts-by-label)
- [如何从已弃用的 Langfuse API 迁移出去？](https://langfuse.com/faq/all/deprecated-api-migration)
- [我的 Langfuse 密钥丢了，还能取回吗？](https://langfuse.com/faq/all/lost-secret-key)
- [观测的 level 可以取哪些值？](https://langfuse.com/faq/all/observation-level-values)
- [在哪里能找到自托管 Langfuse 的 API 参考？](https://langfuse.com/faq/all/self-hosting-api-reference)
- [在哪里查看我的 Langfuse API 密钥？](https://langfuse.com/faq/all/where-are-langfuse-api-keys)
- [为什么 Langfuse API 调用会出现 524 错误？](https://langfuse.com/faq/all/api-524-http-errors)

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 相关 API 资源

- [通过 SDK 查询](https://langfuse.com/docs/api-and-data-platform/features/query-via-sdk) — 同一批端点的强类型 Python 与 JS/TS 封装
- [Metrics API v2](https://langfuse.com/docs/metrics/features/metrics-api#v2) — 读取聚合分析数据
- [CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) — 在终端里调用公共 API
- [MCP Server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) — 把 AI 助手连接到 Langfuse 数据
- [组织级 API](https://langfuse.com/docs/administration/scim-and-org-api) — 预置项目、用户（SCIM）与权限
- [实例管理 API](https://langfuse.com/self-hosting/administration/instance-management-api) — 在自托管安装上管理组织
- [已弃用 API 迁移](https://langfuse.com/faq/all/deprecated-api-migration) — 已停止服务的读取与摄取端点的替代方案

## GitHub Discussions
