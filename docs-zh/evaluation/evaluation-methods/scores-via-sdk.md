---
title: 通过 API/SDK 写入评分
description: 通过 Langfuse SDK 或 API 写入自定义评分。
sidebarTitle: 通过 API/SDK 写入评分
---

# 通过 API/SDK 写入评分

你可以使用 Langfuse SDK 或 API 为追踪、观测、会话和数据集实验添加[评分](https://langfuse.com/docs/evaluation/scores/overview)。这是一种评估方法，让你搭建自定义评估流程，并扩展 Langfuse 的评分能力。评分对象的完整说明见[数据模型](https://langfuse.com/docs/evaluation/scores/data-model#scores)。

如果你希望 Langfuse 替你运行确定性的 Python 或 TypeScript 逻辑，请使用[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)。当你的应用、流水线或 CI 任务自己计算评分，并通过 API 或 SDK 发送给 Langfuse 时，使用本页。

## 通过 API/SDK 写入评分

评分可以挂在不同粒度上：单条追踪、追踪内的特定观测，或整个会话。

评分与评分配置的 POST 和 GET 端点完整说明见 [API 参考](https://langfuse.com/docs/api)。

从 Python SDK v4 或 JS/TS SDK v5 升级？`api.scores.create` 现在接收评分列表，读取评分的方法移到 `api.scores.get_many` / `api.scores.getMany`。参见 [Python v4 → v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5#scores-api) 与 [JS/TS v5 → v6](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6#scores-api) 迁移指南。

### 追踪或观测级评分

你可以通过 Langfuse SDK 或 API 添加评分。评分有四种数据类型：**数值（Numeric）**、**分类（Categorical）**、**布尔（Boolean）**、**文本（Text）**。详见[评分类型](https://langfuse.com/docs/evaluation/scores/overview#score-types)。

如果手动写入评分时用 `trace_id` 把评分关联到追踪，则不必等追踪创建完成。评分会先出现在评分表中，等同 `trace_id` 的追踪创建后自动关联。

下面按 `Score` 数据类型分别给出示例。

对于追踪和观测评分，`trace_id`/`traceId` 必填，`observation_id`/`observationId` 可选。如果你把评分挂到观测上，务必同时提供观测 ID 和对应的追踪 ID。

**Python SDK**

**数值**

数值评分的值必须以 float 提供。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    name="correctness",
    value=0.9,
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    data_type="NUMERIC", # optional, inferred if not provided
    comment="Factually correct", # optional
)

# Method 2: Score current observation (within context)
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    # Score the current observation
    span.score(
        name="correctness",
        value=0.9,
        data_type="NUMERIC",
        comment="Factually correct"
    )

    # Score the trace
    span.score_trace(
        name="overall_quality",
        value=0.95,
        data_type="NUMERIC"
    )


# Method 3: Score via the current context
with langfuse.start_as_current_observation(as_type="span", name="my-operation"):
    # Score the current observation
    langfuse.score_current_span(
        name="correctness",
        value=0.9,
        data_type="NUMERIC",
        comment="Factually correct"
    )

    # Score the trace
    langfuse.score_current_trace(
        name="overall_quality",
        value=0.95,
        data_type="NUMERIC"
    )
```

**分类**

分类评分的值必须以字符串提供。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    name="accuracy",
    value="partially correct",
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    data_type="CATEGORICAL", # optional, inferred if not provided
    comment="Some factual errors", # optional
)

# Method 2: Score current observation (within context)
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    # Score the current observation
    span.score(
        name="accuracy",
        value="partially correct",
        data_type="CATEGORICAL",
        comment="Some factual errors"
    )

    # Score the trace
    span.score_trace(
        name="overall_quality",
        value="partially correct",
        data_type="CATEGORICAL"
    )

# Method 3: Score via the current context
with langfuse.start_as_current_observation(as_type="span", name="my-operation"):
    # Score the current observation
    langfuse.score_current_span(
        name="accuracy",
        value="partially correct",
        data_type="CATEGORICAL",
        comment="Some factual errors"
    )

    # Score the trace
    langfuse.score_current_trace(
        name="overall_quality",
        value="partially correct",
        data_type="CATEGORICAL"
    )
```

**布尔**

布尔评分必须以 float 提供，`1` 表示 true，`0` 表示 false。通过 [v3 scores API](https://api.reference.langfuse.com/#tag/scores/GET/api/public/v3/scores) 读取时，值会以布尔形式返回。POST/GET 评分端点的更多说明见 [API 参考](https://langfuse.com/docs/api)。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    name="helpfulness",
    value=0, # 0 or 1
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    data_type="BOOLEAN", # required, numeric values without data type would be inferred as NUMERIC
    comment="Incorrect answer", # optional
)

# Method 2: Score current observation (within context)
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    # Score the current observation
    span.score(
        name="helpfulness",
        value=1, # 0 or 1
        data_type="BOOLEAN",
        comment="Very helpful response"
    )

    # Score the trace
    span.score_trace(
        name="overall_quality",
        value=1, # 0 or 1
        data_type="BOOLEAN"
    )
# Method 3: Score via the current context
with langfuse.start_as_current_observation(as_type="span", name="my-operation"):
    # Score the current observation
    langfuse.score_current_span(
        name="helpfulness",
        value=1, # 0 or 1
        data_type="BOOLEAN",
        comment="Very helpful response"
    )

    # Score the trace
    langfuse.score_current_trace(
        name="overall_quality",
        value=1, # 0 or 1
        data_type="BOOLEAN"
    )
```

**文本**

文本评分的值必须以字符串提供，长度在 1 到 500 个字符之间。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    name="reviewer_notes",
    value="The response was helpful but could be more concise.",
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    data_type="TEXT", # optional, inferred if not provided
    comment="Reviewed by QA team", # optional
)

# Method 2: Score current observation (within context)
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    # Score the current observation
    span.score(
        name="reviewer_notes",
        value="The response was helpful but could be more concise.",
        data_type="TEXT",
        comment="Reviewed by QA team"
    )

    # Score the trace
    span.score_trace(
        name="overall_notes",
        value="Good quality overall, minor formatting issues.",
        data_type="TEXT"
    )

# Method 3: Score via the current context
with langfuse.start_as_current_observation(as_type="span", name="my-operation"):
    # Score the current observation
    langfuse.score_current_span(
        name="reviewer_notes",
        value="The response was helpful but could be more concise.",
        data_type="TEXT",
        comment="Reviewed by QA team"
    )

    # Score the trace
    langfuse.score_current_trace(
        name="overall_notes",
        value="Good quality overall, minor formatting issues.",
        data_type="TEXT"
    )
```

**JS/TS SDK**

**数值**

数值评分的值必须以 float 提供。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "correctness",
  value: 0.9,
  dataType: "NUMERIC", // optional, inferred if not provided
  comment: "Factually correct", // optional
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**分类**

分类评分的值必须以字符串提供。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "accuracy",
  value: "partially correct",
  dataType: "CATEGORICAL", // optional, inferred if not provided
  comment: "Factually correct", // optional
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**布尔**

布尔评分必须以 float 提供，`1` 表示 true，`0` 表示 false。通过 [v3 scores API](https://api.reference.langfuse.com/#tag/scores/GET/api/public/v3/scores) 读取时，值会以布尔形式返回。POST/GET 评分端点的更多说明见 [API 参考](https://langfuse.com/docs/api)。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "helpfulness",
  value: 0, // 0 or 1
  dataType: "BOOLEAN", // required, numeric values without data type would be inferred as NUMERIC
  comment: "Incorrect answer", // optional
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**文本**

文本评分的值必须以字符串提供，长度在 1 到 500 个字符之间。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "reviewer_notes",
  value: "The response was helpful but could be more concise.",
  dataType: "TEXT", // optional, inferred if not provided
  comment: "Reviewed by QA team", // optional
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**API**

你也可以直接通过 [REST API](https://api.reference.langfuse.com/#tag/scores/POST/api/public/scores) 创建评分。使用 HTTP Basic Auth 认证，用户名为 Langfuse Public Key，密码为 Secret Key。

**数值**

数值评分的值必须以 float 提供。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "correctness",
      "value": 0.9,
      "dataType": "NUMERIC",
      "comment": "Factually correct"
    }
  ]'
```

**分类**

分类评分的值必须以字符串提供。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "accuracy",
      "value": "partially correct",
      "dataType": "CATEGORICAL",
      "comment": "Some factual errors"
    }
  ]'
```

**布尔**

布尔评分必须以 float 提供，`1` 表示 true，`0` 表示 false。通过 [v3 scores API](https://api.reference.langfuse.com/#tag/scores/GET/api/public/v3/scores) 读取时，值会以布尔形式返回。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "helpfulness",
      "value": 0,
      "dataType": "BOOLEAN",
      "comment": "Incorrect answer"
    }
  ]'
```

**文本**

文本评分的值必须以字符串提供，长度在 1 到 500 个字符之间。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "reviewer_notes",
      "value": "The response was helpful but could be more concise.",
      "dataType": "TEXT",
      "comment": "Reviewed by QA team"
    }
  ]'
```

### 浏览器端写入评分

当评分在前端代码中产生时使用 `@langfuse/browser`，例如点赞/点踩的用户反馈、星级评分或客户端质量信号。请使用带 [Scores 写入权限](https://langfuse.com/docs/administration/rbac#api-key-permissions) 的专用密钥，让它只能提交评分。浏览器 SDK 会把每个评分立即发送到 `POST /api/public/scores`（JS/TS SDK v5 及更早版本使用数据摄取 API）。

对于后端服务、脚本、CI 任务和评估流水线，请按上文 JS/TS SDK 示例使用 `@langfuse/client`。

```bash
npm install @langfuse/browser
```

```ts
import { LangfuseBrowserClient } from "@langfuse/browser";

const langfuse = new LangfuseBrowserClient({
  publicKey: process.env.NEXT_PUBLIC_LANGFUSE_PUBLIC_KEY!,
  baseUrl: process.env.NEXT_PUBLIC_LANGFUSE_BASE_URL, // optional, defaults to https://cloud.langfuse.com
});

await langfuse.score({
  traceId: message.traceId,
  observationId: message.generationId, // optional
  id: `user-feedback-${message.traceId}`, // optional, use as an idempotency key
  name: "user-feedback",
  value: 1, // 1 for positive, 0 for negative
  dataType: "BOOLEAN",
  comment: "Helpful answer", // optional
});
```

请求成功后 `score()` 返回 `{ id }`。无需调用 `flush()`。

### 会话级评分

要为整个会话评分（不把评分挂到追踪或观测上），只提供 `session_id`（Python SDK）或 `sessionId`（JS/TS SDK 与 API）即可。

**Python SDK**

```python
from langfuse import get_client
langfuse = get_client()

langfuse.create_score(
    name="session_quality",
    value=0.85,
    session_id="session_id_here",
    data_type="NUMERIC",
    comment="Overall conversation quality"
)
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  name: "session_quality",
  value: 0.85,
  sessionId: "session_id_here",
  dataType: "NUMERIC",
  comment: "Overall conversation quality",
});

await langfuse.flush();
```

**API**

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "sessionId": "session_id_here",
      "name": "session_quality",
      "value": 0.85,
      "dataType": "NUMERIC",
      "comment": "Overall conversation quality"
    }
  ]'
```

## 进阶

### 防止评分重复

默认情况下，Langfuse 允许同一条追踪上存在多个同名 `name` 的评分。如果你要追踪评分随时间的变化，或同一条追踪上收到了多条用户反馈评分，这一行为很有用。

某些场景下，你希望阻止这种行为或覆盖已有评分。一条评分由三个字段确定：`id`、`name` 和日期（`toDate(timestamp)`）。只有三者全部匹配时，新评分才会替换已有评分。为此，请创建一个 **幂等键**，在创建评分时作为 `id`（JS/TS）/ `score_id`（Python）传入（例如 `trace_id-score_name`），并在多次调用间保持 `name` 与 `timestamp` 不变。若三者中任一不同，例如 `id` 相同而 `name` 不同，你会得到一条额外评分，而不是替换。

不要只发送评分更新的一部分字段，指望 Langfuse 把它合并进已有记录。这种合并只在创建后的有限时间窗口内生效，已被弃用，并会被移除。请始终发送完整的评分。

Langfuse 不可变数据模型的更多说明见[如何更新追踪、观测和评分](https://langfuse.com/faq/all/tracing-data-updates#updating-scores)。

### 强制校验评分配置

当你希望把评分标准化以便后续分析时，评分配置很有帮助。

要强制校验评分配置，你可以在创建评分时提供 `configId`，引用之前创建的 `ScoreConfig`。`Score Configs` 可以在 Langfuse UI 中定义，也可以通过我们的 API 定义。[参见创建与管理评分配置的指南](https://langfuse.com/faq/all/manage-score-configs)。

只要你提供了 `ScoreConfig`，评分数据就会按该配置校验。适用以下规则：

- **评分名称**：必须与配置的名称一致
- **评分数据类型**：提供时必须与配置的数据类型一致
- **类型为 `NUMERIC` 时的评分值**：值必须落在配置定义的最小值与最大值范围内（可选，未提供时分别视为 -∞ 和 +∞）
- **类型为 `CATEGORICAL` 时的评分值**：值必须映射到配置中定义的某个分类
- **类型为 `BOOLEAN` 时的评分值**：值必须等于 `0` 或 `1`
- **类型为 `TEXT` 时的评分值**：值必须是非空字符串，且不超过 500 个字符

**Python SDK**

**数值评分**

写入数值评分时，值可以以 float 提供。如果你提供 configId，评分值会按配置的数值范围校验，该范围可能由最小值或最大值定义。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    session_id="session_id_here", # optional, ID of the session the score relates to
    name="accuracy",
    value=0.9,
    comment="Factually correct", # optional
    score_id="unique_id", # optional, can be used as an idempotency key to update the score subsequently
    config_id="78545-6565-3453654-43543", # optional, to ensure that the score follows a specific min/max value range
    data_type="NUMERIC" # optional, possibly inferred
)

# Method 2: Score within context
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    span.score(
        name="accuracy",
        value=0.9,
        comment="Factually correct",
        config_id="78545-6565-3453654-43543",
        data_type="NUMERIC"
    )
```

**分类评分**

分类评分用于评估落在特定分类中的数据。写入分类评分时，值可以以字符串提供。如果你提供 configId，评分值会按配置的分类校验。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    name="correctness",
    value="correct",
    comment="Factually correct", # optional
    score_id="unique_id", # optional, can be used as an idempotency key to update the score subsequently
    config_id="12345-6565-3453654-43543", # optional, to ensure that the score maps to a specific category defined in a score config
    data_type="CATEGORICAL" # optional, possibly inferred
)

# Method 2: Score within context
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    span.score(
        name="correctness",
        value="correct",
        comment="Factually correct",
        config_id="12345-6565-3453654-43543",
        data_type="CATEGORICAL"
    )
```

**布尔评分**

写入布尔评分时，值可以以 float 提供。如果你提供 configId，评分的名称与数据类型必须都与配置一致。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    name="helpfulness",
    value=1,
    comment="Factually correct", # optional
    score_id="unique_id", # optional, can be used as an idempotency key to update the score subsequently
    config_id="93547-6565-3453654-43543", # optional, can be used to infer the score data type and validate the score value
    data_type="BOOLEAN" # optional, possibly inferred
)

# Method 2: Score within context
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    span.score(
        name="helpfulness",
        value=1,
        comment="Factually correct",
        config_id="93547-6565-3453654-43543",
        data_type="BOOLEAN"
    )
```

**文本评分**

写入文本评分时，请把值以字符串提供（1 到 500 个字符）。如果你提供 configId，评分的名称与数据类型必须都与配置一致。

```python
from langfuse import get_client
langfuse = get_client()

# Method 1: Score via low-level method
langfuse.create_score(
    trace_id="trace_id_here",
    observation_id="observation_id_here", # optional
    name="reviewer_notes",
    value="The response was helpful but could be more concise.",
    comment="Reviewed by QA team", # optional
    score_id="unique_id", # optional, can be used as an idempotency key to update the score subsequently
    config_id="24680-6565-3453654-43543", # optional
    data_type="TEXT" # optional, possibly inferred
)

# Method 2: Score within context
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    span.score(
        name="reviewer_notes",
        value="The response was helpful but could be more concise.",
        comment="Reviewed by QA team",
        config_id="24680-6565-3453654-43543",
        data_type="TEXT"
    )
```

**JS/TS SDK**

**数值评分**

写入数值评分时，值可以以 float 提供。如果你提供 configId，评分值会按配置的数值范围校验，该范围可能由最小值或最大值定义。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "accuracy",
  value: 0.9,
  comment: "Factually correct", // optional
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  configId: "78545-6565-3453654-43543", // optional, to ensure that the score follows a specific min/max value range
  dataType: "NUMERIC", // optional, possibly inferred
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**分类评分**

分类评分用于评估落在特定分类中的数据。写入分类评分时，值可以以字符串提供。如果你提供 configId，评分值会按配置的分类校验。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "correctness",
  value: "correct",
  comment: "Factually correct", // optional
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  configId: "12345-6565-3453654-43543", // optional, to ensure that a score maps to a specific category defined in a score config
  dataType: "CATEGORICAL", // optional, possibly inferred
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**布尔评分**

写入布尔评分时，值可以以 float 提供。如果你提供 configId，评分的名称与数据类型必须都与配置一致。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "helpfulness",
  value: 1,
  comment: "Factually correct", // optional
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  configId: "93547-6565-3453654-43543", // optional, can be used to infer the score data type and validate the score value
  dataType: "BOOLEAN", // optional, possibly inferred
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**文本评分**

写入文本评分时，请把值以字符串提供（1 到 500 个字符）。如果你提供 configId，评分的名称与数据类型必须都与配置一致。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

langfuse.score.create({
  traceId: message.traceId,
  observationId: message.generationId, // optional
  name: "reviewer_notes",
  value: "The response was helpful but could be more concise.",
  comment: "Reviewed by QA team", // optional
  id: "unique_id", // optional, can be used as an idempotency key to update the score subsequently
  configId: "24680-6565-3453654-43543", // optional
  dataType: "TEXT", // optional, possibly inferred
});

// Flush the scores in short-lived environments
await langfuse.flush();
```

**API**

你也可以通过 [REST API](https://api.reference.langfuse.com/#tag/scores/POST/api/public/scores) 提供 `configId` 来强制执行评分配置。

**数值评分**

写入数值评分时，值可以以 float 提供。如果你提供 configId，评分值会按配置的数值范围校验。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "id": "unique_id",
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "accuracy",
      "value": 0.9,
      "dataType": "NUMERIC",
      "configId": "78545-6565-3453654-43543",
      "comment": "Factually correct"
    }
  ]'
```

**分类评分**

分类评分用于评估落在特定分类中的数据。如果你提供 configId，评分值会按配置的分类校验。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "id": "unique_id",
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "correctness",
      "value": "correct",
      "dataType": "CATEGORICAL",
      "configId": "12345-6565-3453654-43543",
      "comment": "Factually correct"
    }
  ]'
```

**布尔评分**

写入布尔评分时，值可以以 float 提供。如果你提供 configId，评分的名称与数据类型必须都与配置一致。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "id": "unique_id",
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "helpfulness",
      "value": 1,
      "dataType": "BOOLEAN",
      "configId": "93547-6565-3453654-43543",
      "comment": "Factually correct"
    }
  ]'
```

**文本评分**

写入文本评分时，请把值以字符串提供（1 到 500 个字符）。如果你提供 configId，评分的名称与数据类型必须都与配置一致。

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -u "pk-lf-...":"sk-lf-..." \
  -H "Content-Type: application/json" \
  -d '[
    {
      "id": "unique_id",
      "traceId": "trace_id_here",
      "observationId": "observation_id_here",
      "name": "reviewer_notes",
      "value": "The response was helpful but could be more concise.",
      "dataType": "TEXT",
      "configId": "24680-6565-3453654-43543",
      "comment": "Reviewed by QA team"
    }
  ]'
```

POST/GET 评分配置端点的更多说明见 [API 参考](https://langfuse.com/docs/api)。

### 推断出的评分属性

某些评分属性会根据你的输入推断出来：

- **如果你不提供评分数据类型**，它总会被推断。详见下方表格。
- **对于布尔和分类评分**，我们会尽可能同时提供数值和字符串两种格式的评分值。未作为输入提供的格式，即转换后的值，在下表中称为推断值。
- **通过 [v3 scores API](https://api.reference.langfuse.com/#tag/scores/GET/api/public/v3/scores) 读取时**，布尔评分以单个布尔 `value` 返回。
- **对于分类评分**，字符串表示总会被提供，只有提供了 `ScoreConfig` 时才会生成分类的数值映射。

详细示例：

**数值评分**

例如，假设你要写入一个数值评分来衡量 **accuracy**。下表列出了可能的评分写入场景。

| 值      | 数据类型  | 配置 ID | 说明                                     | 推断出的数据类型 | 有效           |
| ------- | --------- | ------- | ---------------------------------------- | ---------------- | -------------- |
| `0.9`   | `Null`    | `Null`  | 数据类型被推断                           | `NUMERIC`        | 是             |
| `0.9`   | `NUMERIC` | `Null`  | 没有属性被推断                           |                  | 是             |
| `depth` | `NUMERIC` | `Null`  | 错误：值的数据类型与提供的数据类型不匹配 |                  | 否             |
| `0.9`   | `NUMERIC` | `78545` | 没有属性被推断                           |                  | 取决于配置校验 |
| `0.9`   | `Null`    | `78545` | 数据类型被推断                           | `NUMERIC`        | 取决于配置校验 |
| `depth` | `NUMERIC` | `78545` | 错误：值的数据类型与提供的数据类型不匹配 |                  | 否             |

**分类评分**

例如，假设你要写入一个分类评分来衡量 **correctness**。下表列出了可能的评分写入场景。

| 值        | 数据类型      | 配置 ID | 说明                                     | 推断出的数据类型 | 推断出的值表示             | 有效           |
| --------- | ------------- | ------- | ---------------------------------------- | ---------------- | -------------------------- | -------------- |
| `correct` | `Null`        | `Null`  | 数据类型被推断                           | `CATEGORICAL`    |                            | 是             |
| `correct` | `CATEGORICAL` | `Null`  | 没有属性被推断                           |                  |                            | 是             |
| `1`       | `CATEGORICAL` | `Null`  | 错误：值的数据类型与提供的数据类型不匹配 |                  |                            | 否             |
| `correct` | `CATEGORICAL` | `12345` | 数值被推断                               |                  | `4` 对应的数值配置分类映射 | 取决于配置校验 |
| `correct` | `NULL`        | `12345` | 数据类型被推断                           | `CATEGORICAL`    |                            | 取决于配置校验 |
| `1`       | `CATEGORICAL` | `12345` | 错误：值的数据类型与提供的数据类型不匹配 |                  |                            | 否             |

**布尔评分**

例如，假设你要写入一个布尔评分来衡量 **helpfulness**。下表列出了可能的评分写入场景。

| 值      | 数据类型  | 配置 ID | 说明                                      | 推断出的数据类型 | 推断出的值表示 | 有效           |
| ------- | --------- | ------- | ----------------------------------------- | ---------------- | -------------- | -------------- |
| `1`     | `BOOLEAN` | `Null`  | 推断出值的字符串等价形式                  |                  | `True`         | 是             |
| `true`  | `BOOLEAN` | `Null`  | 错误：值的数据类型与提供的数据类型不匹配  |                  |                | 否             |
| `3`     | `BOOLEAN` | `Null`  | 错误：布尔数据类型要求输入值为 `0` 或 `1` |                  |                | 否             |
| `0.9`   | `Null`    | `93547` | 数据类型与值的字符串等价形式被推断        | `BOOLEAN`        | `True`         | 取决于配置校验 |
| `depth` | `BOOLEAN` | `93547` | 错误：值的数据类型与提供的数据类型不匹配  |                  |                | 否             |

**文本评分**

例如，假设你要写入一个文本评分来记录 **reviewer notes**。文本评分必须是非空字符串，且不超过 500 个字符。

| 值                | 数据类型 | 配置 ID | 说明                                     | 推断出的数据类型 | 有效           |
| ----------------- | -------- | ------- | ---------------------------------------- | ---------------- | -------------- |
| `"Good response"` | `Null`   | `Null`  | 数据类型被推断                           | `TEXT`           | 是             |
| `"Good response"` | `TEXT`   | `Null`  | 没有属性被推断                           |                  | 是             |
| `0.9`             | `TEXT`   | `Null`  | 错误：值的数据类型与提供的数据类型不匹配 |                  | 否             |
| `"Good response"` | `TEXT`   | `24680` | 没有属性被推断                           |                  | 取决于配置校验 |
| `"Good response"` | `Null`   | `24680` | 数据类型被推断                           | `TEXT`           | 取决于配置校验 |
| `""`              | `TEXT`   | `Null`  | 错误：文本评分必须非空                   |                  | 否             |

## 通过 API/SDK 更新已有评分

创建评分时，你可以提供可选的 `id`（JS/TS）/ `score_id`（Python）参数。只有当一条重新写入的评分的 `id`、`name` 和 `timestamp`（按日期粒度比较，即 `toDate(timestamp)`）全部一致时，它才会覆盖已有评分。仅 `id` 相同并不够，任一处不同都会产生一条重复评分，而不是更新。

要在不先读取已有评分的情况下覆盖评分，请在首次创建评分时设一个稳定的 `id` 作为幂等键，并在后续调用中保持 `name` 与 `timestamp` 不变。详见[防止评分重复](#防止评分重复)。

## 相关指南

## 指南

- [收集用户反馈](https://langfuse.com/guides/user-feedback-loop) — 把显式和隐式的用户反馈作为评分记录到追踪上，包括通过我们的浏览器 SDK 发送的应用内评分。
- [自定义评估数据流水线](https://langfuse.com/guides/cookbook/example_external_evaluation_pipelines) — 通过拉取追踪、运行自定义评估并把评分写回 Langfuse，持续监控质量。
- [结构化抽取的逐字段评分](https://langfuse.com/guides/cookbook/example_structured_output_extraction) — 为每个输出字段生成一个布尔评分，评估文档抽取效果，捕捉整体准确率掩盖的回归问题。
- [护栏与安全检查](https://langfuse.com/guides/cookbook/security-and-guardrails) — 检查输出是否包含某个关键词、是否符合要求的结构或格式，或是否超出长度限制。
- [自定义内部流程工具](https://langfuse.com/guides/human-in-the-loop-scoring) — 为人工介入流程构建内部工具，按你的自定义 schema 把评分写回 Langfuse。
- [会话级质量追踪](https://langfuse.com/guides/cookbook/example_evaluating_multi_turn_conversations) — 为完整对话评分，例如客服聊天或 agent 会话线程，通过 SDK 或 API 中的 sessionId 挂载评分。
