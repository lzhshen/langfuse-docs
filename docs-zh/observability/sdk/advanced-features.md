---
title: 高级功能
description: 为 Python 和 JS/TS 配置脱敏、日志、采样、多项目路由、评估以及与环境相关的行为。
category: SDKs
---

# 高级功能

使用这些方法可以加固你的 Langfuse 埋点（instrumentation），保护敏感数据，并让 SDK 适配你所处的环境。

## 按埋点范围过滤

Langfuse 现在在两个 SDK 中都应用了**默认的 span 过滤器**，无需额外配置即可让导出内容聚焦于 LLM。

默认情况下，只要满足以下**任意**一条，span 就会被导出：

- 该 span 由 Langfuse SDK 创建（`instrumentation_scope.name == "langfuse-sdk"`）
- 该 span 至少有一个 `gen_ai.*` 属性
- 该 span 来自已知的 LLM 埋点范围（例如 `openinference.*`、`langsmith`、`haystack`、`litellm`、`agent_framework`、`strands-agents`、`vllm`、`opentelemetry.instrumentation.anthropic`）

如果你希望把其他集成加入默认的埋点范围允许列表，请在 [langfuse/langfuse](https://github.com/langfuse/langfuse/issues) 提 issue，附上范围名称和一个示例 span。

你可以在 Langfuse 中通过 `metadata.scope.name` 查看某个 span 的埋点范围。被过滤掉的 span 不会出现在界面中。

要找出被过滤的范围：

1. 启用调试日志（Python 用 `Langfuse(debug=True)` 或 `LANGFUSE_DEBUG="True"`，JS/TS 用 `LANGFUSE_DEBUG="true"` 或 `LANGFUSE_LOG_LEVEL="DEBUG"`）。
2. 运行你的应用，在日志中查看被丢弃 span 的消息和埋点范围名称。
3. 通过与 `is_default_export_span` / `isDefaultExportSpan` 组合，把这些范围加入你的允许列表逻辑。
4. 可选：临时使用 `should_export_span=lambda span: True` 或 `shouldExportSpan: () => true` 检查所有 span，然后恢复过滤。

早期的 SDK 版本默认导出所有未被阻止的 span。要恢复这一行为，请提供一个始终返回
true 的自定义过滤回调。

过滤 span 可能会破坏追踪中的父子关系。例如，如果你过滤掉了父 span 却保留了它的子
span，在 Langfuse 界面里可能会看到「孤立」的观测。请按上面的调试流程把被过滤掉的 span 加回来。

**Python SDK**

默认行为（推荐）：

```python
from langfuse import Langfuse

# Smart default filter (Langfuse + GenAI/LLM spans)
langfuse = Langfuse()
```

导出全部内容：

```python
from langfuse import Langfuse

langfuse = Langfuse(should_export_span=lambda span: True)
```

传入 `should_export_span` 会替换默认过滤器。要保留默认行为并扩展它，请与 `is_default_export_span` 组合。

与内置判定函数组合自定义逻辑：

```python
from langfuse import Langfuse
from langfuse.span_filter import is_default_export_span

langfuse = Langfuse(
    should_export_span=lambda span: (
        is_default_export_span(span)
        or (
            span.instrumentation_scope is not None
            and span.instrumentation_scope.name.startswith("my_framework")
        )
    )
)
```

只导出由 Langfuse SDK 创建的 span：

```python
from langfuse import Langfuse
from langfuse.span_filter import is_langfuse_span

langfuse = Langfuse(should_export_span=is_langfuse_span)
```

可用的 Python 辅助函数：`is_default_export_span`、`is_langfuse_span`、`is_genai_span`、`is_known_llm_instrumentor`、`KNOWN_LLM_INSTRUMENTATION_SCOPE_PREFIXES`。

要阻止特定的埋点范围，请在 `should_export_span` 中表达拒绝规则（`blocked_instrumentation_scopes` 已在 Python SDK v5 中移除）：

```python
from langfuse import Langfuse
from langfuse.span_filter import is_default_export_span

blocked_scopes = {"sqlalchemy", "psycopg"}

langfuse = Langfuse(
    should_export_span=lambda span: (
        span.instrumentation_scope is None
        or span.instrumentation_scope.name not in blocked_scopes
    )
    and is_default_export_span(span)
)
```

**JS/TS SDK**

默认行为（推荐）：

```ts filename="instrumentation.ts"
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  // Smart default filter (Langfuse + GenAI/LLM spans)
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

自定义过滤：

```ts filename="instrumentation.ts" /shouldExportSpan/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor, ShouldExportSpan } from "@langfuse/otel";

const shouldExportSpan: ShouldExportSpan = ({ otelSpan }) =>
  otelSpan.instrumentationScope.name !== "express";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor({ shouldExportSpan })],
});

sdk.start();
```

传入 `shouldExportSpan` 会替换默认过滤器，所以如果你想扩展而不是替换默认行为，请在回调中包含默认条件。

与默认过滤器组合：

```ts filename="instrumentation.ts"
import { isDefaultExportSpan, type ShouldExportSpan } from "@langfuse/otel";

const shouldExportSpan: ShouldExportSpan = ({ otelSpan }) =>
  isDefaultExportSpan(otelSpan) ||
  otelSpan.instrumentationScope.name.startsWith("my-framework");
```

`@langfuse/otel` 提供的 JS/TS 辅助函数：`isDefaultExportSpan`、`isLangfuseSpan`、`isGenAISpan`、`isKnownLLMInstrumentor`、`KNOWN_LLM_INSTRUMENTATION_SCOPE_PREFIXES`。

导出全部内容：

```ts filename="instrumentation.ts"
new LangfuseSpanProcessor({ shouldExportSpan: () => true });
```

了解更多关于[在已有的 OpenTelemetry 环境中使用 Langfuse](https://langfuse.com/faq/all/existing-otel-setup)的内容。

## 脱敏敏感数据

如果你的追踪数据可能包含 PII、密钥等敏感信息，请在把 span 发送到 Langfuse 之前配置一个脱敏钩子。对于 Python SDK 应用，优先使用 `mask_otel_spans`，因为它在导出阶段作用于原始 OpenTelemetry span 属性，包括第三方埋点创建的 span。

**Python SDK**

使用 `mask_otel_spans` 为需要在导出前修改的 OpenTelemetry span 返回稀疏补丁。

```python
import re
from typing import Optional

from langfuse import Langfuse
from langfuse.types import (
    MaskOtelSpansParams,
    MaskOtelSpansResult,
    OtelSpanPatch,
)

email_pattern = re.compile(r"\b[\w.-]+?@[\w.-]+?\.\w+?\b")


def mask_otel_spans(
    *, params: MaskOtelSpansParams
) -> Optional[MaskOtelSpansResult]:
    patches = {}

    for identifier, span in params.spans.items():
        replacements = {}

        for key, value in span.attributes.items():
            if isinstance(value, str):
                masked_value = email_pattern.sub("[EMAIL_REDACTED]", value)

                if masked_value != value:
                    replacements[key] = masked_value

        if replacements:
            patches[identifier] = OtelSpanPatch(set_attributes=replacements)

    return MaskOtelSpansResult(span_patches=patches)


langfuse = Langfuse(mask_otel_spans=mask_otel_spans)
```

`mask_otel_spans` 是同步的，通常运行在 OpenTelemetry 批量 span 处理器的 worker 线程上；在 `flush()` 和关闭时，它可能运行在调用方线程上。请保持函数执行足够快，以免堵塞导出队列。关于完整行为、错误处理以及与旧版 `mask` 的对比，参见[脱敏](https://langfuse.com/docs/observability/features/masking)。

**JS/TS SDK**

你可以为 [`LangfuseSpanProcessor`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_otel.LangfuseSpanProcessor.html) 提供一个 `mask` 函数。该函数会作用于每个观测的输入、输出和元数据。

该函数接收一个对象 `{ data }`，其中 `data` 是属性值的 JSON 字符串。它应返回脱敏后的数据。

```ts filename="instrumentation.ts" /mask: /
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const spanProcessor = new LangfuseSpanProcessor({
  mask: ({ data }) =>
    data.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, "***MASKED_CREDIT_CARD***"),
});

const sdk = new NodeSDK({ spanProcessors: [spanProcessor] });

sdk.start();
```

## 日志与调试

Langfuse SDK 可以提供详细的日志和调试信息，帮助你排查应用中的问题。

**Python SDK**

**通过环境变量：**

你可以通过 `LANGFUSE_DEBUG` 环境变量设置日志级别来启用调试模式。

```bash
export LANGFUSE_DEBUG="True"
```

**在代码中：**

Langfuse SDK 使用 Python 标准 `logging` 模块。主 logger 的名称是 `"langfuse"`。
要启用详细的调试日志，你可以：

1.  设置 `debug=True` 参数，即在初始化 `Langfuse` 客户端时传入。
2.  手动配置 `"langfuse"` logger：

```python
import logging

langfuse_logger = logging.getLogger("langfuse")
langfuse_logger.setLevel(logging.DEBUG)
```

`langfuse` logger 的默认日志级别是 `logging.WARNING`。

**JS/TS SDK**

你可以配置全局 SDK logger 来控制日志输出的详细程度。这在调试时很有用。

**通过环境变量：**

你可以通过 `LANGFUSE_LOG_LEVEL` 环境变量设置日志级别来启用调试模式。

```bash
export LANGFUSE_LOG_LEVEL="DEBUG"
```

**在代码中：**

```typescript /configureGlobalLogger/
import { configureGlobalLogger, LogLevel } from "@langfuse/core";

// Set the log level to DEBUG to see all log messages
configureGlobalLogger({ level: LogLevel.DEBUG });
```

可用的日志级别有 `DEBUG`、`INFO`、`WARN` 和 `ERROR`。

## 采样

采样让你只把一部分追踪发送到 Langfuse。这有助于降低高流量应用的成本和噪声。

**Python SDK**

**在代码中：**

你可以在初始化客户端时设置 `sample_rate` 参数，让 SDK 对追踪进行采样。该值应为 `0.0`（采样 0% 的追踪）到 `1.0`（采样 100% 的追踪）之间的浮点数。

如果某条追踪未被采样，它的任何[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)以及相关评分都不会发送到 Langfuse。

```python
from langfuse import Langfuse

# Sample approximately 20% of traces
langfuse_sampled = Langfuse(sample_rate=0.2)
```

**通过环境变量：**

你也可以使用 `LANGFUSE_SAMPLE_RATE` 环境变量设置采样率。

```bash
export LANGFUSE_SAMPLE_RATE="0.2"
```

**JS/TS SDK**

**在代码中：**

Langfuse 遵循 OpenTelemetry 的采样决定。在 OTEL `NodeSDK` 上配置采样器，可以控制哪些追踪到达 Langfuse，并降低高负载场景下的噪声和成本。

```ts filename="instrumentation.ts" /TraceIdRatioBasedSampler/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { TraceIdRatioBasedSampler } from "@opentelemetry/sdk-trace-base";

const sdk = new NodeSDK({
  sampler: new TraceIdRatioBasedSampler(0.2),
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

**通过环境变量：**

你也可以使用 `LANGFUSE_SAMPLE_RATE` 环境变量设置采样率。

```bash
export LANGFUSE_SAMPLE_RATE="0.2"
```

## 隔离的 TracerProvider

你可以为 Langfuse 配置独立的 OpenTelemetry TracerProvider。这样可以在 Langfuse 追踪与其他可观测系统之间建立隔离。

隔离带来的好处：

- Langfuse 的 span 不会发送到你的其他可观测后端（例如 Datadog、Jaeger、Zipkin）
- 第三方库的 span 不会发送到 Langfuse
- 配置和采样率相互独立

尽管 TracerProvider 之间是隔离的，它们共享同一个 OpenTelemetry 上下文来跟踪活跃 span。这可能导致 span 关系问题：

- 来自一个 TracerProvider 的父 span 可能拥有来自另一个 TracerProvider 的子 span
- 如果某些 span 的父 span 属于另一个 TracerProvider，它们可能显示为「孤立」
- 追踪层级可能不完整或难以理解

请仔细规划埋点，避免产生混乱的追踪结构。

**Python SDK**

```python {4, 5}
from opentelemetry.sdk.trace import TracerProvider
from langfuse import Langfuse

langfuse_tracer_provider = TracerProvider() # do not set to global tracer provider to keep isolation
langfuse = Langfuse(tracer_provider=langfuse_tracer_provider)
langfuse.start_observation(name="myspan").end() # Span will be isolated from remaining OTEL instrumentation
```

**JS/TS SDK**

用自定义 provider 隔离 Langfuse 的 span，避免把它们发送到其他导出器。

```ts /setLangfuseTracerProvider/
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { setLangfuseTracerProvider } from "@langfuse/tracing";

// Create a new TracerProvider and register the LangfuseSpanProcessor
// do not set this TracerProvider as the global TracerProvider
const langfuseTracerProvider = new NodeTracerProvider({
  spanProcessors: [new LangfuseSpanProcessor()],
})

// Register the isolated TracerProvider
setLangfuseTracerProvider(langfuseTracerProvider)
```

了解更多关于[在已有的 OpenTelemetry 环境中使用 Langfuse](https://langfuse.com/faq/all/existing-otel-setup)的内容。

## 多项目设置

**Python SDK**

多项目设置在 Python SDK 中处于**实验性**阶段，并且在第三方 OpenTelemetry 集成方面有重要限制。

Langfuse Python SDK 支持通过多个 public key 把追踪路由到同一应用内的不同项目。之所以可行，是因为 Langfuse SDK 会在它生成的所有 span 上添加一个包含 public key 的特定 span 属性。

**工作原理：**

1. **Span 属性**：Langfuse SDK 会在它创建的 span 上添加一个包含 public key 的特定 span 属性
2. **多个处理器**：多个 span 处理器注册到全局 tracer provider 上，每个处理器都有自己的导出器，并绑定到特定的 public key
3. **过滤**：在每个 span 处理器内部，根据 public key 属性是否存在及其值来过滤 span

**第三方库的重要限制：**

会自动发出 OpenTelemetry span 的第三方库（例如 HTTP 客户端、数据库、其他埋点库）**没有** Langfuse public key 的 span 属性。因此：

- 通过导出过滤但没有 public key 的第三方 span 无法路由到特定项目
- 这些 span 会被所有 span 处理器处理，可能被发送到所有项目
- 在默认过滤器下，这主要影响来自第三方埋点器的 GenAI/LLM span（基础设施 span 通常会被过滤掉）

**为什么是实验性的？**
这种方式要求在所有集成中向每一次 Langfuse SDK 执行传入 `public_key` 参数，以确保正确路由；而通过过滤的第三方 span 可能出现在所有项目中。

### 初始化

要设置多个项目，请为每个项目初始化独立的 Langfuse 客户端：

```python
from langfuse import Langfuse

# Initialize clients for different projects
project_a_client = Langfuse(
    public_key="pk-lf-project-a-...",
    secret_key="sk-lf-project-a-...",
    base_url="https://cloud.langfuse.com"
)

project_b_client = Langfuse(
    public_key="pk-lf-project-b-...",
    secret_key="sk-lf-project-b-...",
    base_url="https://cloud.langfuse.com"
)
```

### 集成用法

在多项目设置中，所有集成都必须指定 `public_key` 参数，以确保追踪被路由到正确的项目。

**Observe 装饰器：**

把 `langfuse_public_key` 作为关键字参数传给 _最外层_ 被观测的函数（不是传给装饰器）。从 Python SDK >= 3.2.2 起，嵌套的被装饰函数会自动从当前所在的执行上下文中取到 public key。此外，`get_client` 的调用也会识别被装饰函数执行上下文中当前的 `langfuse_public_key`，因此不必在这里再次传入 `langfuse_public_key`。

```python
from langfuse import observe

@observe
def nested():
    # get_client call is context aware
    # if it runs inside another decorated function that has
    # langfuse_public_key passed, it does not need passing here again


@observe
def process_data_for_project_a(data):
    # passing `langfuse_public_key` here again is not necessarily
    # as it is stored in execution context
    nested()

    return {"processed": data}

@observe
def process_data_for_project_b(data):
    # passing `langfuse_public_key` here again is not necessarily
    # as it is stored in execution context
    nested()

    return {"enhanced": data}

# Route to Project A
# Top-most decorated function needs `langfuse_public_key` kwarg
result_a = process_data_for_project_a(
    data="input data",
    langfuse_public_key="pk-lf-project-a-..."
)

# Route to Project B
# Top-most decorated function needs `langfuse_public_key` kwarg
result_b = process_data_for_project_b(
    data="input data",
    langfuse_public_key="pk-lf-project-b-..."
)
```

**OpenAI 集成：**

在 OpenAI 调用中把 `langfuse_public_key` 作为关键字参数加入：

```python
from langfuse.openai import openai

client = openai.OpenAI()

# Route to Project A
response_a = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello from Project A"}],
    langfuse_public_key="pk-lf-project-a-..."
)

# Route to Project B
response_b = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello from Project B"}],
    langfuse_public_key="pk-lf-project-b-..."
)
```

**Langchain 集成：**

在 CallbackHandler 构造函数中加入 `public_key`：

```python
from langfuse.langchain import CallbackHandler
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

# Create handlers for different projects
handler_a = CallbackHandler(public_key="pk-lf-project-a-...")
handler_b = CallbackHandler(public_key="pk-lf-project-b-...")

llm = ChatOpenAI(model_name="gpt-4o")
prompt = ChatPromptTemplate.from_template("Tell me about {topic}")
chain = prompt | llm

# Route to Project A
response_a = chain.invoke(
    {"topic": "machine learning"},
    config={"callbacks": [handler_a]}
)

# Route to Project B
response_b = chain.invoke(
    {"topic": "data science"},
    config={"callbacks": [handler_b]}
)
```

**重要注意事项：**

- 所有集成中的每一次 Langfuse SDK 执行都必须包含相应的 public key 参数
- 缺少 public key 参数可能导致追踪被路由到默认项目或丢失
- 通过过滤的第三方 OpenTelemetry span 由于缺少 Langfuse public key 属性，可能出现在所有项目中

**JS/TS SDK**

JS/TS SDK 支持两种多项目模式：

- **固定项目集合**：为每个项目注册一个 `LangfuseSpanProcessor`。当项目在启动时已知时，这种方式最合适，例如每个环境一个项目。
- **每请求一个项目**：在运行时为每个请求选择项目，例如多租户应用中每个客户都自带 Langfuse 凭证。

### 固定项目集合

注册多个 `LangfuseSpanProcessor` 实例，每个实例使用自己的凭证。

```ts filename="instrumentation.ts"
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  spanProcessors: [
    new LangfuseSpanProcessor({
      publicKey: "pk-lf-public-key-project-1",
      secretKey: "sk-lf-secret-key-project-1",
    }),
    new LangfuseSpanProcessor({
      publicKey: "pk-lf-public-key-project-2",
      secretKey: "sk-lf-secret-key-project-2",
    }),
  ],
});

sdk.start();
```

该配置会把每个处理器过滤器接受的所有 span 发送到两个项目。你可以为每个处理器配置自定义的 `shouldExportSpan` 过滤器，控制哪些追踪进入哪个项目。

每个处理器在整个进程生命周期内都持有自己的导出器和缓冲区，所以当租户很多或租户在运行时创建时，不要为每个租户添加一个处理器。改用每请求一个项目。

### 每请求一个项目

要在运行时选择 Langfuse 项目，请为每个请求创建一个短生命周期的 `TracerProvider`，并把它放在 OpenTelemetry 上下文中。一个只通过 `setLangfuseTracerProvider` 注册一次的路由 provider 会把每个 Langfuse span 转发给活跃上下文中的 provider：

- 每个请求都有自己的 `LangfuseSpanProcessor`，使用该项目的凭证。请求结束时，provider 会被 flush 并关闭，随后被垃圾回收。不会按租户累积任何东西。
- 每请求的 provider 从不全局注册。并发请求保持隔离，因为上下文的作用域限定在每个请求的异步调用链内。
- 在没有请求上下文的情况下启动的 span 会进入一个没有处理器的 provider，被丢弃而不是发送到默认项目。

```ts filename="langfuse-projects.ts"
import {
  context,
  createContextKey,
  type Context,
  type Tracer,
  type TracerProvider,
} from "@opentelemetry/api";
import {
  AlwaysOnSampler,
  BasicTracerProvider,
} from "@opentelemetry/sdk-trace-base";
import { setLangfuseTracerProvider } from "@langfuse/tracing";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const PROJECT_PROVIDER = createContextKey("langfuse.project-tracer-provider");

// Spans started outside of `withLangfuseProject` are dropped
const NOOP_PROVIDER = new BasicTracerProvider();

class ProjectRoutingTracerProvider implements TracerProvider {
  getTracer(name: string, version?: string): Tracer {
    const resolve = (ctx: Context) =>
      (
        (ctx.getValue(PROJECT_PROVIDER) as TracerProvider | undefined) ??
        NOOP_PROVIDER
      ).getTracer(name, version);

    return {
      startSpan: (spanName, options, ctx = context.active()) =>
        resolve(ctx).startSpan(spanName, options, ctx),
      startActiveSpan: ((spanName: string, ...args: unknown[]) => {
        const ctx = args.length >= 3 ? (args[1] as Context) : context.active();
        const tracer = resolve(ctx);
        return (tracer.startActiveSpan as (...a: unknown[]) => unknown).call(
          tracer,
          spanName,
          ...args,
        );
      }) as Tracer["startActiveSpan"],
    };
  }
}

// Register once at startup. Do not register this provider globally.
export const projectRoutingTracerProvider = new ProjectRoutingTracerProvider();
setLangfuseTracerProvider(projectRoutingTracerProvider);

export async function withLangfuseProject<T>(
  credentials: { publicKey: string; secretKey: string; baseUrl: string },
  fn: () => Promise<T>,
): Promise<T> {
  const provider = new BasicTracerProvider({
    // Record spans even if an upstream sampler dropped the parent span
    sampler: new AlwaysOnSampler(),
    spanProcessors: [new LangfuseSpanProcessor(credentials)],
  });

  try {
    return await context.with(
      context.active().setValue(PROJECT_PROVIDER, provider),
      fn,
    );
  } finally {
    // Flushes all spans of this request, then releases the provider.
    // A failed export must not fail the request itself.
    await provider
      .shutdown()
      .catch((error) => console.error("Langfuse export failed", error));
  }
}
```

用 `withLangfuseProject` 包裹每个请求。回调内部的追踪调用，包括 `startObservation`、`startActiveObservation`、`observe` 以及 OpenAI 集成，都会发送到该项目。要获得每个请求可复现的 trace ID，例如从你自己的系统链接到该追踪，请传入用 [`createTraceId`](https://langfuse.com/docs/observability/features/trace-ids-and-distributed-tracing) 构建的父 span 上下文：

```ts filename="handler.ts"
import { createTraceId, startActiveObservation } from "@langfuse/tracing";
import { withLangfuseProject } from "./langfuse-projects";

export async function handleRequest(
  requestId: string,
  tenant: { publicKey: string; secretKey: string; baseUrl: string },
) {
  await withLangfuseProject(tenant, async () => {
    await startActiveObservation(
      "handle-request",
      async (span) => {
        span.update({ input: { message: "Hello" } });
        // ... your application logic
      },
      {
        // Optional: derive the trace ID from your own request ID
        parentSpanContext: {
          traceId: await createTraceId(requestId),
          spanId: "0123456789abcdef",
          traceFlags: 1,
        },
      },
    );
  });
}
```

`withLangfuseProject` 会等待请求的 span 导出完成后才返回，这会给每个请求增加一次导出往返。如果你的运行时在响应发送后仍在运行，可以移除 `await`，让 `provider.shutdown()` 的导出在后台执行。

**限制**

这种方式依赖 OpenTelemetry 的异步上下文。`NodeSDK` 和 `NodeTracerProvider.register()` 会建立所需的 `AsyncLocalStorage` 上下文管理器。如果你的应用两者都没用，请在启动时注册一个，否则所有 span 都会被丢弃：

```ts
import { context } from "@opentelemetry/api";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";

context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
```

请记住这些限制：

- **在请求上下文之外启动的 span 会被丢弃。** 这包括在请求之外创建的长生命周期事件发射器、socket 或连接池的回调，以及在请求回调之外从保存的观测句柄（`span.startObservation(...)`）创建的 span。要让某个回调留在请求所属的项目中，请在请求上下文活跃时绑定它：`emitter.on("data", context.bind(context.active(), handler))`。
- **在请求结束后才结束的 span 会丢失。** `provider.shutdown()` 只导出已经结束的 span。请在 `withLangfuseProject` 回调返回前结束所有观测，包括流式 generation 和后台工作。
- **第三方 OpenTelemetry 埋点不会被路由。** 使用全局 OpenTelemetry tracer provider 的库不会经过路由 provider，因此它们的 span 不会发送到请求的项目。接受 `tracer` 选项的集成，例如 [Vercel AI SDK](https://langfuse.com/integrations/frameworks/vercel-ai-sdk)，可以通过传入路由 provider 的 tracer 来路由，例如 `experimental_telemetry: { isEnabled: true, tracer: projectRoutingTracerProvider.getTracer("ai") }`。
- **共享工作队列可能把 span 发送到错误的项目。** 在跨请求共享的队列上运行的代码，可能会在队列排空时活跃的那个请求的上下文中执行。在那里启动的 span 会发送到该请求的项目。请确保 Langfuse span 从请求自身的异步调用链中启动。
- **LangChain 需要设置 `LANGCHAIN_CALLBACKS_BACKGROUND=false`。** 默认情况下，LangChain JS 在共享的后台队列上运行回调，因此 [LangChain `CallbackHandler`](https://langfuse.com/integrations/frameworks/langchain) 可能把一次运行记录到另一个并发请求的项目中。设置 `LANGCHAIN_CALLBACKS_BACKGROUND=false` 环境变量，让回调在请求内部运行，并在 `withLangfuseProject` 回调中 await 你的链。
- **始终传入所有凭证。** 对于缺失的选项，`LangfuseSpanProcessor` 会回退到 `LANGFUSE_PUBLIC_KEY`、`LANGFUSE_SECRET_KEY` 和 `LANGFUSE_BASE_URL` 环境变量，`baseUrl` 默认为 `https://cloud.langfuse.com`。请为每个项目显式传入 `publicKey`、`secretKey` 和 `baseUrl`，避免把数据发送到错误的项目或区域。
- **只有追踪会被路由。** `LangfuseClient` 来自 `@langfuse/client`，用于评分、提示词和数据集，它通过自己的构造参数或 `LANGFUSE_*` 环境变量进行认证。要为某个租户的追踪打分或获取该租户的提示词，请在 `withLangfuseProject` 内用相同凭证创建一个客户端：`new LangfuseClient({ publicKey, secretKey, baseUrl })`。
- **每个请求都会打开自己的导出管道。** 每个请求都会创建自己的导出器，并在结束时至少发送一次导出请求。速率限制按 Langfuse 组织计算，因此极高的请求量可能触及 [API 限制](https://langfuse.com/faq/all/api-limits)。

## 首个 token 时间（TTFT）

你可以手动设置 LLM 调用的首个 token 时间（TTFT）。这有助于测量 LLM 调用的延迟，并识别出较慢的 LLM 调用。

**Python SDK**

你可以使用 `completion_start_time` 属性手动设置 LLM 调用的首个 token 时间（TTFT）。这有助于测量 LLM 调用的延迟，并识别出较慢的 LLM 调用。

```python
from langfuse import get_client
import datetime, time

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="generation", name="TTFT-Generation") as generation:
    time.sleep(3)
    generation.update(
        completion_start_time=datetime.datetime.now(),
        output="some response",
    )

langfuse.flush()
```

**JS/TS SDK**

你可以使用 `completionStartTime` 属性手动设置 LLM 调用的首个 token 时间（TTFT）。这有助于测量 LLM 调用的延迟，并识别出较慢的 LLM 调用。

```ts
import { startActiveObservation } from "@langfuse/tracing";

startActiveObservation("llm-call", async (span) => {
  span.update({
    completionStartTime: new Date().toISOString(),
  });
});
```

## 自签名 SSL 证书（自托管 Langfuse）

如果你正在[自托管](https://langfuse.com/docs/deployment/self-host) Langfuse，并且希望使用自签名 SSL 证书，就需要配置 SDK 信任该自签名证书：

更改 SSL 设置会带来重大安全影响，具体取决于你的环境。请在继续之前务必理解这些影响。

**1. 让 OpenTelemetry span 导出器信任自签名证书**

```bash filename=".env"
OTEL_EXPORTER_OTLP_TRACES_CERTIFICATE="/path/to/my-selfsigned-cert.crt"
```

**2. 让 HTTPX 信任发往 Langfuse 实例的其他所有 API 请求的证书**

```python filename="main.py"
import os

import httpx

from langfuse import Langfuse

httpx_client = httpx.Client(verify=os.environ["OTEL_EXPORTER_OTLP_TRACES_CERTIFICATE"])

langfuse = Langfuse(httpx_client=httpx_client)
```

## 与 Sentry 搭配设置

如果你的应用同时使用 Sentry 和 Langfuse，需要配置自定义的 OpenTelemetry 设置，因为两个工具都用 OpenTelemetry 做追踪。[本指南介绍如何把错误监控数据发送到 Sentry，同时在 Langfuse 中捕获 LLM 可观测性追踪](https://langfuse.com/faq/all/existing-sentry-setup)。

## 线程池与多进程

**Python SDK**

使用 OpenTelemetry 的 threading instrumentor，让上下文在 worker 线程之间流转。

```python
from opentelemetry.instrumentation.threading import ThreadingInstrumentor

ThreadingInstrumentor().instrument()
```

对于多进程，请遵循 [OpenTelemetry 指南](https://github.com/open-telemetry/opentelemetry-python/issues/2765#issuecomment-1158402076)。如果你使用 Pydantic Logfire，请启用 `distributed_tracing=True`。要跨服务或跨进程追踪，参见 [Trace ID 与分布式追踪](https://langfuse.com/docs/observability/features/trace-ids-and-distributed-tracing)。
