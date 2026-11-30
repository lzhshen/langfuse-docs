---
title: 掩码
description: 配置掩码，在数据发送到 Langfuse 之前，从 Langfuse SDK 数据与 OpenTelemetry span 属性中脱敏敏感信息。
sidebarTitle: 掩码
---

# 对敏感 LLM 数据进行掩码

掩码让你能控制发送到 Langfuse 的[追踪](https://langfuse.com/docs/tracing/overview)数据。用掩码函数在追踪数据离开你的应用之前脱敏敏感信息，例如：

1. 从追踪或观测的输入、输出与元数据中脱敏敏感信息。
2. 在导出前转换 OpenTelemetry span 属性。
3. 按合规或隐私要求实现细粒度的数据过滤。

关于 Langfuse 围绕存储数据采取的数据安全与隐私措施，详见[安全与合规概述](https://langfuse.com/security)。

## 配置掩码

**Python SDK**

Python SDK 支持两个掩码钩子。新的 Python SDK 配置请优先使用 `mask_otel_spans`。

| 方法              | 状态 | 运行时机                                                                                             | 覆盖范围                                                                                        |
| ----------------- | ---- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `mask_otel_spans` | 推荐 | 在导出阶段，即 Langfuse 决定这个客户端应导出哪些 OpenTelemetry span 之后，且在 Langfuse 处理媒体之后 | 来自 Langfuse SDK span 以及由这个 Langfuse 客户端导出的第三方埋点的原始 OpenTelemetry span 属性 |
| `mask`            | 旧版 | 在创建 Langfuse SDK 属性时同步运行                                                                   | 通过 Langfuse SDK API（如 `start_observation()` 和 `update()`）写入的数据                       |

用 `mask_otel_spans` 在 Langfuse 客户端导出之前修改 OpenTelemetry span 属性。该钩子收到一个 OpenTelemetry 导出批次的只读快照，并为需要改动的 span 返回稀疏补丁。

```python
from typing import Optional

from langfuse import Langfuse
from langfuse.types import (
    MaskOtelSpansParams,
    MaskOtelSpansResult,
    OtelSpanPatch,
)


def mask_otel_spans(
    *, params: MaskOtelSpansParams
) -> Optional[MaskOtelSpansResult]:
    patches = {}

    for identifier, span in params.spans.items():
        if span.instrumentation_scope_name == "openai":
            patches[identifier] = OtelSpanPatch(
                delete_attributes=(
                    "gen_ai.prompt.0.content",
                    "gen_ai.completion.0.content",
                ),
                set_attributes={"masking.applied": True},
            )

    return MaskOtelSpansResult(span_patches=patches)


langfuse = Langfuse(mask_otel_spans=mask_otel_spans)
```

### `mask_otel_spans` 的行为

`mask_otel_spans` 遵循 Python SDK 公开的类型契约：

- 它通过 `params.spans` 接收一个 OpenTelemetry 导出批次。一个批次不保证包含完整的追踪、请求或 Langfuse 观测树。
- 每个键是 `OtelSpanIdentifier(trace_id, span_id)`。返回补丁时复用 `params.spans` 里的标识符对象。
- 每个值是 `OtelSpanData` 快照，已经过 `should_export_span` 过滤并完成导出阶段的媒体处理。它的 `attributes` 与 `resource_attributes` 映射是只读的。
- 返回 `None` 可让整个批次保持不变。
- 返回 `MaskOtelSpansResult(span_patches=...)` 可删除或替换选定 span 上的属性。
- 补丁是稀疏的。省略不需要改动的 span。
- `OtelSpanPatch` 先删除 `delete_attributes`，再应用 `set_attributes`，因此同一个键同时出现时以 `set_attributes` 为准。
- `set_attributes` 的值必须是合法的 OpenTelemetry 属性值：字符串、布尔值、整数、浮点数，或这些标量类型的同类型序列。
- 在 Python SDK v5 中，元数据属性（`langfuse.observation.metadata.<key>` 和 `langfuse.trace.metadata.<key>`）保存的是 JSON 编码的值，例如 `'"prod"'` 表示字符串 `prod`。用 `json.loads()` 解码，并以 JSON 编码的形式设置替换值，例如 `json.dumps("REDACTED")`。
- 该钩子只能改动 span 属性。它无法改动 span 名称、ID、父子关系、资源属性、事件、链接或埋点作用域。
- 该钩子只影响由这个 Langfuse 客户端导出的 span。如果同一批 OpenTelemetry span 也发往另一个导出器，那个导出器会收到自己那份未被修改的副本。

`mask_otel_spans` 只影响经过 Langfuse Python SDK span processor 并由这个 Langfuse 客户端导出的 span。如果你还通过独立的 OpenTelemetry span processor 或导出器把遥测发往另一个可观测性后端，那个后端会收到自己那份未被修改的 span 副本。为任何非 Langfuse 的导出器单独配置掩码。

`mask_otel_spans` 是同步的。它通常运行在 OpenTelemetry batch span processor 的工作线程上，因此不应阻塞应用的主调用线程。在 `flush()` 和关闭期间，它可能运行在调用线程上。

让这个函数保持确定且快速。可以发起网络调用，但缓慢的掩码会积压 OpenTelemetry 导出队列并延迟 span 导出。避免在掩码函数里做耗时操作、无上限重试、请求内状态、当前活动 span 以及异步 I/O。

如果 `mask_otel_spans` 抛出异常或返回非法的 `MaskOtelSpansResult`，Langfuse 会丢弃整个导出批次。如果单个 `OtelSpanPatch` 非法，Langfuse 只从 Langfuse 导出中丢弃那个 span。返回的非法属性值只会删除受影响的属性。

### 旧版 `mask` 的行为

`mask` 参数是旧版的 Python SDK 掩码钩子。它在创建 Langfuse SDK 属性时同步运行，只作用于通过 Langfuse SDK API（如 `start_observation()` 和 `update()`）写入的数据。它不会检查第三方埋点产生的最终原始 OpenTelemetry span 属性。

只有当你确实需要在创建 Langfuse SDK 属性时转换数据，才使用 `mask`。

```python
from typing import Any

from langfuse import Langfuse


def masking_function(*, data: Any, **kwargs: Any) -> Any:
    if isinstance(data, str) and data.startswith("SECRET_"):
        return "REDACTED"

    if isinstance(data, dict):
        return {key: masking_function(data=value) for key, value in data.items()}

    if isinstance(data, list):
        return [masking_function(data=item) for item in data]

    return data


langfuse = Langfuse(mask=masking_function)
```

新的 Python SDK 掩码配置请优先使用 `mask_otel_spans`。

### 示例

#### 用 `mask_otel_spans` 对信用卡号脱敏

这个示例扫描导出的 OpenTelemetry 字符串属性，找出类似信用卡号的模式，并在 span 导出到 Langfuse 之前替换匹配内容。

```python
import re
from typing import Optional

from langfuse import Langfuse, observe
from langfuse.types import (
    MaskOtelSpansParams,
    MaskOtelSpansResult,
    OtelSpanPatch,
)

credit_card_pattern = re.compile(r"\b(?:\d[ -]*?){13,19}\b")


def mask_otel_spans(
    *, params: MaskOtelSpansParams
) -> Optional[MaskOtelSpansResult]:
    patches = {}

    for identifier, span in params.spans.items():
        replacements = {}

        for key, value in span.attributes.items():
            if isinstance(value, str):
                masked_value = credit_card_pattern.sub(
                    "[REDACTED CREDIT CARD]", value
                )

                if masked_value != value:
                    replacements[key] = masked_value

        if replacements:
            patches[identifier] = OtelSpanPatch(set_attributes=replacements)

    return MaskOtelSpansResult(span_patches=patches)


langfuse = Langfuse(mask_otel_spans=mask_otel_spans)


@observe()
def process_payment():
    return "Customer paid with card number 4111 1111 1111 1111."


result = process_payment()

print(result)
# Output: Customer paid with card number 4111 1111 1111 1111.

# Flush spans in short-lived applications.
langfuse.flush()
```

你的应用里打印出的函数结果没有变化。发送到 Langfuse 的导出 span 属性中包含脱敏后的值。

#### 对邮箱地址和电话号码脱敏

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
phone_pattern = re.compile(r"\b\d{3}[-. ]?\d{3}[-. ]?\d{4}\b")


def mask_otel_spans(
    *, params: MaskOtelSpansParams
) -> Optional[MaskOtelSpansResult]:
    patches = {}

    for identifier, span in params.spans.items():
        replacements = {}

        for key, value in span.attributes.items():
            if isinstance(value, str):
                masked_value = email_pattern.sub("[REDACTED EMAIL]", value)
                masked_value = phone_pattern.sub("[REDACTED PHONE]", masked_value)

                if masked_value != value:
                    replacements[key] = masked_value

        if replacements:
            patches[identifier] = OtelSpanPatch(set_attributes=replacements)

    return MaskOtelSpansResult(span_patches=patches)


langfuse = Langfuse(mask_otel_spans=mask_otel_spans)
```

**JS/TS SDK**

要避免敏感数据发送到 Langfuse，把 `mask` 函数提供给 `LangfuseSpanProcessor` 即可。这个函数会作用于每个观测的 `input`、`output` 与 `metadata`。

该函数收到一个对象 `{ data }`，其中 `data` 是属性值的 JSON 字符串化结果。它应返回掩码后的数据。

```ts filename="instrumentation.ts" /mask:/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const spanProcessor = new LangfuseSpanProcessor({
  mask: ({ data }) => {
    const maskedData = data.replace(
      /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g,
      "***MASKED_CREDIT_CARD***",
    );

    return maskedData;
  },
});

const sdk = new NodeSDK({
  spanProcessors: [spanProcessor],
});

sdk.start();
```

更多细节见 [JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide)。

**LangChain (JS/TS)**

掩码在 `LangfuseSpanProcessor` 上配置——LangChain [CallbackHandler](https://langfuse.com/integrations/frameworks/langchain) 创建的 span 会自动经过它，因此无需 LangChain 专用的掩码配置：

```typescript
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { CallbackHandler } from "@langfuse/langchain";

const spanProcessor = new LangfuseSpanProcessor({
  mask: ({ data }) => {
    if (typeof data === "string" && data.startsWith("SECRET_")) {
      return "REDACTED";
    }

    return data;
  },
});

const sdk = new NodeSDK({ spanProcessors: [spanProcessor] });
sdk.start();

const handler = new CallbackHandler();
```

## 在 OpenTelemetry 中做掩码

在纯 OpenTelemetry 追踪配置中，在敏感 span 属性到达 Langfuse 之前做掩码。你可以在两处应用掩码：

- **在应用内：** 尽量不记录敏感属性。否则，用特定语言或自定义的 span processor 或导出层，在 OTLP 导出前转换它们。当敏感数据不能离开应用时，选择这种方式。
- **在 OpenTelemetry Collector 中：** 让追踪经过一个可选的 Collector，用 attributes、redaction 或 transform processor 集中掩码属性。filter processor 会丢弃整个 span，因此只有在你确实想移除 span 时才使用它。这种方式适合在多个服务之间应用统一的策略。

```mermaid
flowchart LR
  App["Application (OpenTelemetry SDK)"] -->|"OTLP traces"| Collector["OpenTelemetry Collector<br/>(masking processors)"]
  Collector -->|"OTLP/HTTP"| Langfuse["Langfuse"]
```

Collector 侧掩码发生在遥测离开应用之后。把 Collector 部署在合适的信任边界内，并保护应用与 Collector 之间的连接。

关于常见的 Collector processor 模式，见 OpenTelemetry 的[处理敏感数据](https://opentelemetry.io/docs/security/handling-sensitive-data/)指南；关于导出配置，见 [Langfuse OpenTelemetry 集成指南](https://langfuse.com/integrations/native/opentelemetry)。

## 相关资源

- [数据保留](https://langfuse.com/docs/administration/data-retention) - 在配置的保留期之后自动删除追踪、观测、评分与媒体资源。
- [数据删除](https://langfuse.com/docs/administration/data-deletion) - 手动删除单条或批量的追踪。

## GitHub 讨论
