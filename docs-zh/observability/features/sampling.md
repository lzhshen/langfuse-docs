---
title: 采样
description: 配置采样，控制 Langfuse 服务器收集的追踪数量。
sidebarTitle: 采样
---

# 采样

采样可以用来控制 Langfuse 收集的追踪数量。采样在客户端处理。

你可以通过设置 `LANGFUSE_SAMPLE_RATE` 环境变量，或使用 `sample_rate`/`sampleRate` 构造函数参数来配置采样率。该值必须介于 0 和 1 之间。

默认值为 1，表示收集全部追踪。值 0.2 表示只收集 20% 的追踪。SDK 在追踪层面采样，也就是说，如果某条追踪被采样，这条追踪内的所有观测和评分也会被采样。

**Python SDK**

使用 Python SDK 时，你可以在初始化客户端时配置采样：

```python
from langfuse import Langfuse, get_client
import os

# Method 1: Set environment variable
os.environ["LANGFUSE_SAMPLE_RATE"] = "0.5"  # As string in env var
langfuse = get_client()

# Method 2: Initialize with constructor parameter then get client
Langfuse(sample_rate=0.5)  # 50% of traces will be sampled
langfuse = get_client()
```

使用 `@observe()` 装饰器时：

```python
from langfuse import observe, Langfuse, get_client

# Initialize the client with sampling
Langfuse(sample_rate=0.3)  # 30% of traces will be sampled

@observe()
def process_data():
    # Only ~30% of calls to this function will generate traces
    # The decision is made at the trace level (first observation)
    pass
```

如果某条追踪未被采样，它的任何[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)以及相关评分都不会发送到 Langfuse，这能大幅减少高流量应用的数据量。

**JS/TS SDK**

Langfuse 遵循 OpenTelemetry 的采样决定。你可以在 OTEL SDK 中配置采样器，控制哪些追踪发送到 Langfuse。这有助于管理成本，并降低高流量应用中的噪声。

下面是一个配置 `TraceIdRatioBasedSampler`、只发送 20% 追踪的示例：

```ts filename="instrumentation.ts" /new TraceIdRatioBasedSampler(0.2)/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";

const sdk = new NodeSDK({
  // Sample 20% of all traces
  sampler: new TraceIdRatioBasedSampler(0.2),
  spanProcessors: [new LangfuseSpanProcessor()],
});
```

更多细节见 [JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide#sampling)。

**OpenAI（JS/TS）**

Langfuse 遵循 OpenTelemetry 的采样决定。你可以在 OTEL SDK 中配置采样器，控制哪些追踪发送到 Langfuse。这有助于管理成本，并降低高流量应用中的噪声。

下面是一个配置 `TraceIdRatioBasedSampler`、只发送 20% 追踪的示例：

```ts filename="instrumentation.ts" /new TraceIdRatioBasedSampler(0.2)/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";

const sdk = new NodeSDK({
  // Sample 20% of all traces
  sampler: new TraceIdRatioBasedSampler(0.2),
  spanProcessors: [new LangfuseSpanProcessor()],
});
```

照常初始化 OpenAI 集成：

```ts
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";

const openai = observeOpenAI(new OpenAI());
```

更多细节见 [OpenAI 集成（JS/TS）](https://langfuse.com/integrations/model-providers/openai-js)。

**Langchain（JS/TS）**

Langfuse 对 Langchain（JS/TS）同样遵循 OpenTelemetry 的采样决定。先在 OTEL SDK 中配置采样，再初始化回调处理器。

```ts filename="instrumentation.ts" /new TraceIdRatioBasedSampler(0.2)/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";

const sdk = new NodeSDK({
  // Sample 20% of all traces
  sampler: new TraceIdRatioBasedSampler(0.2),
  spanProcessors: [new LangfuseSpanProcessor()],
});
```

配置好追踪和采样之后，照常初始化 Langchain 回调处理器：

```ts
import { CallbackHandler } from "@langfuse/langchain";

const handler = new CallbackHandler();
```

更多细节见 [Langchain 集成（JS/TS）](https://langfuse.com/integrations/frameworks/langchain)。

**Vercel AI SDK（JS/TS）**

使用 [Vercel AI SDK 集成](https://langfuse.com/integrations/frameworks/vercel-ai-sdk)时

```ts filename="instrumentation.ts" {/new TraceIdRatioBasedSampler(0.5)/}
import { registerOTel } from "@vercel/otel";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";

export function register() {
  registerOTel({
    serviceName: "langfuse-vercel-ai-nextjs-example",
    traceSampler: new TraceIdRatioBasedSampler(0.5),
    spanProcessors: [new LangfuseSpanProcessor()],
  });
}
```

## GitHub 讨论
