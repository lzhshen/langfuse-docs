---
title: "追踪 ID 与分布式追踪"
description: "在 Langfuse 中用自定义追踪 ID 和 tracer ID 实现分布式追踪。跨服务关联追踪、使用确定性 ID，并与你现有的追踪基础设施集成。"
sidebarTitle: 追踪 ID 与分布式追踪
---

# 追踪 ID 与分布式追踪

**追踪 ID** 是一个唯一标识符，会随着请求在你的系统中流转。在分布式系统里，追踪 ID 让你能跨多个服务关联操作，并还原完整的请求生命周期。

默认情况下，Langfuse 会分配随机的 32 位十六进制字符追踪 ID 和 16 位十六进制字符观测 ID。

## 创建与访问追踪 ID

**Python SDK**

用 [`create_trace_id()`](https://python.reference.langfuse.com/langfuse#Langfuse.create_trace_id) 生成追踪 ID。如果提供了 `seed`，ID 就是确定性的。用同一个 seed 可以得到同一个 ID。这适合把外部 ID 与 Langfuse 追踪关联起来。

```python /create_trace_id/
from langfuse import get_client, Langfuse
langfuse = get_client()

external_request_id = "req_12345"
deterministic_trace_id = langfuse.create_trace_id(seed=external_request_id)
```

用 [`get_current_trace_id()`](https://python.reference.langfuse.com/langfuse#Langfuse.get_current_trace_id) 获取当前追踪 ID，用 [`get_current_observation_id`](https://python.reference.langfuse.com/langfuse#Langfuse.get_current_observation_id) 获取当前观测 ID。

你也可以用 `observation.trace_id` 和 `observation.id`，直接从 LangfuseSpan 或 LangfuseGeneration 对象上访问追踪 ID 和观测 ID。

```python /create_trace_id/ /get_current_trace_id/ /get_current_observation_id/
from langfuse import get_client, Langfuse
langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="my-op") as current_op:
    trace_id = langfuse.get_current_trace_id()
    observation_id = langfuse.get_current_observation_id()
    print(trace_id, observation_id)
```

**JS/TS SDK**

用 [`createTraceId`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.createTraceId.html) 从 seed 生成确定性的追踪 ID。

```ts /createTraceId/ /getActiveTraceId/
import { createTraceId, startObservation } from "@langfuse/tracing";

const externalId = "support-ticket-54321";
const langfuseTraceId = await createTraceId(externalId);
```

用 [`getActiveTraceId`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.getActiveTraceId.html) 获取活动追踪 ID，用 [`getActiveSpanId`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.getActiveSpanId.html) 获取当前观测 ID。

```ts /getActiveTraceId/
import { startObservation, getActiveTraceId } from "@langfuse/tracing";

await startObservation("run", async (span) => {
  const traceId = getActiveTraceId();
  console.log(`Current trace ID: ${traceId}`);
});
```

## 设置自定义追踪 ID

你可以用 Langfuse SDK 包裹应用代码，同时设置自定义追踪 ID。

**Python SDK**

**使用上下文管理器**

```python
from langfuse import get_client

langfuse = get_client()

# Use a predefined trace ID with trace_context parameter
with langfuse.start_as_current_observation(
    as_type="span",
    name="my-operation",
    trace_context={
        "trace_id": "abcdef1234567890abcdef1234567890",  # Must be 32 hex chars
        "parent_span_id": "fedcba0987654321"  # Optional, 16 hex chars
    }
) as observation:
    print(f"This observation has trace_id: {observation.trace_id}")
    # YOUR APPLICATION CODE HERE
```

**使用装饰器**

```python
from langfuse import observe

@observe()
def my_operation(input):
    # YOUR APPLICATION CODE HERE
    result = call_llm(input)
    return result

process_user_request(
    input="Hello",
    langfuse_trace_id="abcdef1234567890abcdef1234567890" # Must be 32 hex chars
)
```

**JS/TS SDK**

**确定性追踪 ID**

用预先确定的 `traceId` 开启新追踪时，你还必须为父观测提供一个任意的父 `spanId`。父 span ID 的取值无关紧要，只要它是合法的 16 位十六进制字符字符串即可，因为这个 span 在追踪中并不真实存在，只用于让新建的观测继承追踪 ID。

你可以用 `createTraceId` 从种子字符串生成合法且确定性的追踪 ID。这适合把 Langfuse 追踪与外部系统的 ID（比如工单 ID）关联起来。

```typescript
import { createTraceId, startObservation } from "@langfuse/tracing";

const externalId = "support-ticket-54321";

// Generate a valid, deterministic traceId from the external ID
const langfuseTraceId = await createTraceId(externalId);

// You can now start a new trace with this ID
const rootSpan = startObservation(
  "process-ticket",
  {},
  {
    parentSpanContext: {
      traceId: langfuseTraceId,
      spanId: "0123456789abcdef", // A valid 16 hexchar string; value is irrelevant as parent span does not exist but only used for inheritance
      traceFlags: 1, // mark trace as sampled
    },
  }
);

// Later, you can regenerate the same traceId to score or retrieve the trace
const scoringTraceId = await createTraceId(externalId);
// scoringTraceId will be the same as langfuseTraceId
```

设置 parentSpanContext 会让新建的 span 脱离当前活动 span 上下文，因为它不再从上下文中的当前活动 span 继承。

更多细节见 [Langfuse SDK 埋点文档](https://langfuse.com/docs/observability/sdk/instrumentation#trace-ids)。
