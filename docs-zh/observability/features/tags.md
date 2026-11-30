---
title: 标签
description: 标签依据用例、所用函数与 API、环境和其他标准，帮助你筛选并组织 Langfuse 中的追踪与观测。
sidebarTitle: 标签
---

# 标签

有了标签，你就可以对 Langfuse 中的观测与追踪进行分类和筛选。

标签是字符串（每个最长 200 个字符），一个观测可以有多个标签。如果某个标签超过 200 个字符，它会被丢弃。

一条追踪内所有观测上的全部标签会被自动汇总，
并添加到 Langfuse 中的追踪对象上。

## 在标签与 metadata 之间选择

做新的埋点时，优先用 **metadata 承载结构化属性**。把**标签留给一小组稳定、相互独立的标记**。两者都能帮你筛选观测，但它们的结构和聚合行为不同。

|          | Metadata                                         | 标签                               |
| -------- | ------------------------------------------------ | ---------------------------------- |
| 结构     | 命名的键值对                                     | 一组字符串标签                     |
| 示例     | `{"workflow": "checkout", "customer_id": "123"}` | `["billing", "priority"]`          |
| 适合用来 | 名字与值都明确的属性，包括标识符和请求上下文     | 表示归属多个分类                   |
| 设计考量 | 一个字段可能有很多不同取值，让部分聚合变得昂贵   | 标签可以重叠，使细分和总计更难解读 |

当信息与以下专用字段匹配时，改用这些字段：[environment](https://langfuse.com/docs/observability/features/environments)、[user ID](https://langfuse.com/docs/observability/features/users) 和 [session ID](https://langfuse.com/docs/observability/features/sessions)。

### 筛选与分组不是一回事

筛选回答的是「显示客户 123 的观测」。分组回答的是「显示每个客户的成本」。一个字段可能适合筛选，但作为仪表盘的分组维度并不可用，或者效率不高。

在专门为报表挑选字段之前，先查看[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)和 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api) 支持的维度。支持用 metadata 筛选，并不意味着支持任意 metadata 细分。

### 为不同取值与重叠分类做好规划

基数指的是不同取值的数量。工作流字段可能有十个取值；客户 ID 可能有上百万个。这类标识符优先用 metadata 承载，不要为每个取值建一个标签。metadata 能保留它们的结构，但并不能省掉聚合大量不同取值的成本。

标签带来另一个考量：一个观测可以同时属于多个分类。按单个标签分组，与按完整标签组合分组，回答的是不同的问题。在解读或相加各分类的总计之前，先确认细分行为。

## 在 Langfuse UI 中

观测有了标签之后，你可以：

- 在追踪表和观测表中按一个或多个标签筛选，包括从[筛选搜索栏](https://langfuse.com/docs/observability/features/filter-search-bar)筛选（`tags:(billing AND urgent)`）。
- 按标签切分[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)和[指标](https://langfuse.com/docs/metrics/features/metrics-api)，例如对比 `checkout` 与 `support-bot` 的成本或延迟。
- 按功能、端点或工作流组织追踪，而不把这类分类混进环境、用户或会话。

  ![带 Trace Tags 列的追踪表](https://langfuse.com/images/docs/tags-traces-table.png)

## 标签之后无法修改

由于 Langfuse 对观测采用不可变的数据模型，标签在创建之后无法在 UI 中添加或编辑。

## 实现

用 `propagate_attributes()` 把标签应用到某个上下文中的一组观测。

**Python SDK**

使用 `@observe()` 装饰器时：

```python /propagate_attributes/
from langfuse import observe, propagate_attributes

@observe()
def my_function():
    # Apply tags to all child observations
    with propagate_attributes(
        tags=["tag-1", "tag-2"]
    ):
        # All nested observations automatically have these tags
        result = process_data()
        return result
```

直接创建观测时：

```python /propagate_attributes(tags=["tag-1", "tag-2"])/
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="my-operation") as root_span:
    # Apply tags to all child observations
    with propagate_attributes(tags=["tag-1", "tag-2"]):
        # All observations created here automatically have these tags
        with root_span.start_as_current_observation(
            as_type="generation",
            name="llm-call",
            model="gpt-4o"
        ) as gen:
            # This generation automatically has the tags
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

  // Apply tags to all child observations
  await propagateAttributes(
    {
      tags: ["tag-1", "tag-2"],
    },
    async () => {
      // All observations created here automatically have these tags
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
    // Apply tags to all child observations
    return await propagateAttributes(
      { tags: ["tag-1", "tag-2"] },
      async () => {
        // All nested observations automatically have these tags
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

**OpenAI（Python）**

```python /propagate_attributes/
from langfuse import get_client, propagate_attributes
from langfuse.openai import openai

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="openai-call"):
    # Apply tags to all observations including OpenAI generation
    with propagate_attributes(
        tags=["tag-1", "tag-2"]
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

另一种做法是，使用 OpenAI 时不在外层套[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)：

```python
from langfuse.openai import openai

completion = openai.chat.completions.create(
  name="test-chat",
  model="gpt-3.5-turbo",
  messages=[
    {"role": "system", "content": "You are a calculator."},
    {"role": "user", "content": "1 + 1 = "}],
  temperature=0,
  metadata={"langfuse_tags": ["tag-1", "tag-2"]}
)
```

**OpenAI（JS/TS）**

```ts /propagateAttributes/
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";

await startActiveObservation("openai-call", async () => {
  // Apply tags to all observations
  await propagateAttributes(
    {
      tags: ["tag-1", "tag-2"],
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

**Langchain（Python）**

```python /propagate_attributes/
from langfuse import get_client, propagate_attributes
from langfuse.langchain import CallbackHandler

langfuse = get_client()
langfuse_handler = CallbackHandler()

with langfuse.start_as_current_observation(as_type="span", name="langchain-call"):
    # Apply tags to all child observations
    with propagate_attributes(
        tags=["tag-1", "tag-2"]
    ):
        response = chain.invoke(
            {"topic": "cats"},
            config={"callbacks": [langfuse_handler]}
        )
```

另一种做法是，在链调用中使用 metadata：

```python
from langfuse.langchain import CallbackHandler

handler = CallbackHandler()

chain.invoke(
    {"animal": "dog"},
    config={
        "callbacks": [handler],
        "metadata": {"langfuse_tags": ["tag-1", "tag-2"]},
    },
)
```

**Langchain（JS/TS）**

```ts /propagateAttributes/
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";
import { CallbackHandler } from "@langfuse/langchain";

const langfuseHandler = new CallbackHandler();

// Apply tags to all child observations
await propagateAttributes(
  {
    tags: ["tag-1", "tag-2"],
  },
  async () => {
    await chain.invoke(
      { input: "<user_input>" },
      { callbacks: [langfuseHandler] }
    );
  }
);
```

另一种做法是，使用 [CallbackHandler](https://langfuse.com/integrations/frameworks/langchain) 时把 `tags` 传给构造函数：

```ts
const handler = new CallbackHandler({
  tags: ["tag-1", "tag-2"],
});
```

或者在链调用中通过 runnable 配置动态设置标签：

```ts
const langfuseHandler = new CallbackHandler()
const tags = ["tag-1", "tag-2"];

// Pass config to the chain invocation to be parsed as Langfuse trace attributes
await chain.invoke({ input: "<user_input>" }, { callbacks: [langfuseHandler], tags: tags });
```

## 相关资源

- [筛选搜索栏](https://langfuse.com/docs/observability/features/filter-search-bar)——用 `tags:(billing AND urgent)` 这类类型化查询按标签筛选观测与追踪
- [Metadata](https://langfuse.com/docs/observability/features/metadata#choosing-between-tags-and-metadata)——用命名属性承载结构化上下文
- [Environments](https://langfuse.com/docs/observability/features/environments)——隔离生产、预发布与开发数据
- [自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)——按标签细分指标
- [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api)——查询按标签筛选后的聚合用量与成本
- [评分与标签](https://langfuse.com/docs/evaluation/scores/overview#scores-vs-tags)——需要在追踪之后分类或评估时，选择评分
- [好的追踪长什么样？](https://langfuse.com/docs/observability/best-practices#use-tags-for-business-level-dimensions)——为筛选和报表挑选属性

## GitHub Discussions
