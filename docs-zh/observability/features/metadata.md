---
title: 元数据
description: 为观测添加自定义元数据，以便更好地理解并关联你的观测
sidebarTitle: 元数据
---

# 元数据

观测（见 [Langfuse 数据模型](https://langfuse.com/docs/observability/data-model)）可以用元数据来丰富，帮助你更好地理解自己的应用，并在 Langfuse 中关联各个观测。

你可以在 Langfuse UI 和 API 中按元数据键进行筛选。

## 在标签与元数据之间做选择

对于新的埋点，优先使用**面向结构化属性的元数据**。用**标签表示一小组稳定且相互独立的标记**。两者都能帮你筛选观测，但它们的结构和聚合行为不同。

|          | 元数据                                           | 标签                               |
| -------- | ------------------------------------------------ | ---------------------------------- |
| 结构     | 具名的键值对                                     | 一组字符串标签                     |
| 示例     | `{"workflow": "checkout", "customer_id": "123"}` | `["billing", "priority"]`          |
| 适用场景 | 名称和取值明确的属性，包括标识符和请求上下文     | 对多个分类的归属                   |
| 设计考量 | 一个字段可能有很多不同取值，使某些聚合变得昂贵   | 标签可能重叠，使拆分和总计更难解读 |

当专用字段与你记录的信息相符时，请使用这些字段，例如[环境](https://langfuse.com/docs/observability/features/environments)、[用户 ID](https://langfuse.com/docs/observability/features/users) 和[会话 ID](https://langfuse.com/docs/observability/features/sessions)。

### 筛选与分组不是一回事

筛选回答的是「显示客户 123 的观测」。分组回答的是「显示每个客户的成本」。一个字段可能适合用于筛选，却不一定能作为仪表盘的分组维度使用，或者用起来效率不高。

在专门为报表选择字段之前，请先查看[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)和 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api) 支持的维度。支持元数据筛选，并不意味着支持按任意元数据做拆分。

### 为不同取值和重叠分类做好规划

基数（cardinality）指不同取值的数量。workflow 字段可能有十个取值；customer ID 字段可能有数百万个。对于这类标识符，优先使用元数据，而不是为每个取值创建一个标签。元数据保留了它们的结构，但并不能消除聚合大量不同取值的成本。

标签还会带来另一层考量：一个观测可以属于多个分类。按单个标签分组和按完整的标签组合分组，回答的是不同的问题。在解读或相加各分类的总计之前，请先确认拆分行为。

## 元数据取值

在 Langfuse v4.59.0 及更高版本上使用 Python SDK v5 和 JS/TS SDK v6 时，嵌套对象会变成可筛选的点分路径，例如 `a.b`。如果两个键映射到同一个点分路径，则以第一个值为准。元数据值以字符串存储。在 UI 和 [Observations API](https://langfuse.com/docs/api-and-data-platform/features/public-api#observations-filters) 中，数值比较（`=`、`>`、`<`、`>=`、`<=`）对能解析为数字的值有效。布尔值按文本筛选。

## 传播的元数据

使用 `propagate_attributes()` 可以确保元数据自动应用到某个上下文内的所有观测。传播的元数据是键值对。在 Python SDK v5 和 JS/TS SDK v6 中，取值可以是字符串、数字、布尔值、列表或对象。每个值按 JSON 计必须不超过 200 个字符，因此字符串最多 198 个字符；更长的值会被丢弃并给出警告。顶层的 `null` / `None` 值也会被丢弃并给出警告。在 Python SDK v4 和 JS/TS SDK v5 中，请使用不超过 200 个字符的字符串值。键请使用字母和数字字符。

**Python SDK**

使用 `@observe()` 装饰器时：

```python /propagate_attributes/
from langfuse import observe, propagate_attributes

@observe()
def process_data():
    # Propagate metadata to all child observations
    with propagate_attributes(
        metadata={"source": "api", "region": "us-east-1", "user_tier": "premium"}
    ):
        # All nested observations automatically inherit this metadata
        result = perform_processing()
        return result
```

直接创建观测时：

```python /propagate_attributes(metadata={"request_id": "req_12345", "region": "us-east-1"})/
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="process-request") as root_span:
    # Propagate metadata to all child observations
    with propagate_attributes(metadata={"request_id": "req_12345", "region": "us-east-1"}):
        # All observations created here automatically have this metadata
        with root_span.start_as_current_observation(
            as_type="generation",
            name="generate-response",
            model="gpt-4o"
        ) as gen:
            # This generation automatically has the metadata
            pass
```

**JS/TS SDK**

使用上下文管理器时：

```ts /propagateAttributes/
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";

await startActiveObservation("context-manager", async (span) => {
  span.update({
    input: { query: "What is the capital of France?" },
  });

  // Propagate metadata to all child observations
  await propagateAttributes(
    {
      metadata: { source: "api", region: "us-east-1", userTier: "premium" },
    },
    async () => {
      // All observations created here automatically have this metadata
      // ... your logic ...
    }
  );
});
```

使用 `observe` 包装器时：

```ts /propagateAttributes/
import { observe, propagateAttributes } from "@langfuse/tracing";

const processData = observe(
  async (data: string) => {
    // Propagate metadata to all child observations
    return await propagateAttributes(
      { metadata: { source: "api", region: "us-east-1" } },
      async () => {
        // All nested observations automatically inherit this metadata
        const result = await performProcessing(data);
        return result;
      }
    );
  },
  { name: "process-data" }
);

const result = await processData("input");
```

更多细节见 [JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide)。

**OpenAI (Python)**

```python /propagate_attributes/
from langfuse import get_client, propagate_attributes
from langfuse.openai import openai

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="openai-call"):
    # Propagate metadata to all observations including OpenAI generation
    with propagate_attributes(
        metadata={"source": "api", "region": "us-east-1"}
    ):
        completion = openai.chat.completions.create(
            name="test-chat",
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a calculator."},
                {"role": "user", "content": "1 + 1 = "}
            ],
            temperature=0,
        )
```

**OpenAI (JS/TS)**

```ts /propagateAttributes/
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";

await startActiveObservation("openai-call", async () => {
  // Propagate metadata to all observations
  await propagateAttributes(
    {
      metadata: { source: "api", region: "us-east-1" },
    },
    async () => {
      const res = await observeOpenAI(new OpenAI()).chat.completions.create({
        messages: [{ role: "system", content: "Tell me a story about a dog." }],
        model: "gpt-3.5-turbo",
        max_tokens: 300,
      });
    }
  );
});
```

**Langchain (Python)**

```python /propagate_attributes/
from langfuse import get_client, propagate_attributes
from langfuse.langchain import CallbackHandler

langfuse = get_client()
langfuse_handler = CallbackHandler()

with langfuse.start_as_current_observation(as_type="span", name="langchain-call"):
    # Propagate metadata to all child observations
    with propagate_attributes(
        metadata={"foo": "bar", "baz": "qux"}
    ):
        response = chain.invoke(
            {"topic": "cats"},
            config={"callbacks": [langfuse_handler]}
        )
```

**Langchain (JS/TS)**

```ts /propagateAttributes/
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";
import { CallbackHandler } from "@langfuse/langchain";

const langfuseHandler = new CallbackHandler();

// Propagate metadata to all child observations
await propagateAttributes(
  {
    metadata: { key: "value" },
  },
  async () => {
    await chain.invoke(
      { input: "<user_input>" },
      { callbacks: [langfuseHandler] }
    );
  }
);
```

**Flowise**

你可以通过 override 配置设置 `metadata`，更多细节见 [Flowise 集成文档](https://langfuse.com/docs/flowise)。

## 不传播的元数据

你也可以只给特定的观测添加元数据：

**Python SDK**

```python
# Python SDK
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="process-request") as root_span:
    # Add metadata to this specific observation only
    root_span.update(metadata={"stage": "parsing"})

    # ... or access span via the current context
    langfuse.update_current_span(metadata={"stage": "parsing"})
```

**JS/TS SDK**

```typescript
// TypeScript SDK
import {
  startActiveObservation,
  updateActiveObservation,
} from "@langfuse/tracing";

await startActiveObservation("process-request", async (span) => {
  // Add metadata to this specific observation only
  span.update({
    metadata: { stage: "parsing" },
  })

  // ... or access span via the current context
  updateActiveObservation({
    metadata: { stage: "parsing" },
  });
});
```

## GitHub 讨论
