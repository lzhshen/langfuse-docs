---
title: 事件队列与批处理
description: Langfuse 追踪的队列与批处理配置。
---

# 事件队列与批处理

Langfuse 的客户端 SDK 与集成都设计为在后台排队并批量发送请求，以优化 API 调用与网络耗时。批次由时间与大小共同决定（事件数量和批次大小）。

### 配置

所有集成都自带合理的默认配置，但你可以按需自定义批处理行为。

| 选项（Python）[SDK 构造函数，环境变量]          | 选项（JS）                | 说明                                     |
| ----------------------------------------------- | ------------------------- | ---------------------------------------- |
| `flush_at`, `LANGFUSE_FLUSH_AT`                 | `flushAt`                 | 发送前最多累积的事件数量。               |
| `flush_interval`, `LANGFUSE_FLUSH_INTERVAL` (s) | `flushInterval` (seconds) | 发送一个批次前的最长等待时间，单位为秒。 |

例如，你可以设置 `flushAt=1` 让每个事件立即发送，或设置 `flushInterval=1` 每秒发送一次。

**Python SDK**

```python
from langfuse import Langfuse

langfuse = Langfuse(flush_at=100, flush_interval=1)
```

**JS/TS SDK**

```ts
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

export const langfuseSpanProcessor = new LangfuseSpanProcessor({
  flushAt: 100,
  flushInterval: 1,
});

const sdk = new NodeSDK({ spanProcessors: [langfuseSpanProcessor] });
sdk.start();
```

### 手动 flush

在无服务器函数（例如 Vercel Functions、AWS Lambda）这类短生命周期环境中，你应当显式 flush 追踪（trace），再让进程退出或运行环境冻结。如果不 flush 客户端，你可能会丢失事件。

如果你想立即发送一个批次，可以调用客户端的 `flush` 方法。遇到网络问题时，flush 会记录错误并重试该批次，但永远不会抛出异常。

**Python SDK**

```python
from langfuse import get_client

# access the client directly

langfuse = get_client()

# Flush all pending observations

langfuse.flush()

```

如果你要退出应用，请使用 `shutdown` 方法，确保所有请求都被 flush，并等待未完成的请求，然后再让进程退出。该函数成功执行后，将不再向 Langfuse API 发送任何事件。

```python
from langfuse import get_client

langfuse = get_client()

langfuse.shutdown()
```

**JS/TS SDK**

`LangfuseSpanProcessor` 会缓冲事件并分批发送，因此最后一次 flush 能确保数据不丢失。

你可以从 OTEL SDK 的初始化文件中导出这个处理器。

```ts filename="instrumentation.ts" /langfuseSpanProcessor/ /forceFlush/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

// Export the processor to be able to flush it
export const langfuseSpanProcessor = new LangfuseSpanProcessor();

const sdk = new NodeSDK({
  spanProcessors: [langfuseSpanProcessor],
});

sdk.start();
```

然后，在无服务器函数的处理函数中，于函数退出前调用 `forceFlush()`。

```ts filename="handler.ts"
import { langfuseSpanProcessor } from "./instrumentation";

export async function handler(event, context) {
  // ... your application logic ...

  // Flush before exiting
  await langfuseSpanProcessor.forceFlush();
}
```

**OpenAI SDK（Python）**

```python
from langfuse import get_client

# access the client directly
langfuse = get_client()

# Flush all pending observations
langfuse.flush()
```

**Langchain**

```python
from langfuse import get_client

langfuse = get_client()

langfuse.flush()

# access the client directly
langfuse_handler.client.flush()

```

**Langchain（JS）**

```javascript
await langfuseHandler.flushAsync();
```

如果你要退出应用，请使用 `shutdownAsync` 方法，确保所有请求都被 flush，并等待未完成的请求，然后再让进程退出。

```javascript
await langfuseHandler.shutdownAsync();
```
