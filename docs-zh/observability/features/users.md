---
title: 用户追踪
description: 用户级 LLM 可观测性，用来追踪 token 用量、使用量和单个用户的反馈。
sidebarTitle: 用户追踪
---

# 用户追踪

用户（Users）视图提供所有用户的概览，也能深入查看单个用户。把 Langfuse 中的数据映射到具体用户很简单，只需在各个观测上传播 `userId` 属性。它可以是用户名、邮箱，或任何其他唯一标识符。`userId` 是可选的，但使用它能让你从 Langfuse 中得到更多，例如按 `userId` 聚合 LLM 使用成本等指标。更多信息见集成文档。

_想改为采集用户反馈信号？见[用户反馈](https://langfuse.com/docs/observability/features/user-feedback)。_

## 产品用法

用户列表提供 Langfuse 已追踪的所有用户的概览，让你可以按总 token 用量、追踪数量和用户反馈轻松切分。单个用户视图则深入呈现某一位用户：查看聚合指标，或浏览该用户的全部追踪与反馈。

_[视频：查看每个用户的追踪与评分](https://static.langfuse.com/docs-videos/overview-users.mp4)：用户列表展示每个用户的首次与末次事件、追踪数量、token 与成本。点击某个用户即可打开其页面，查看总观测数、token 与成本、追踪记录，以及「评分」标签页中该用户所有追踪上的每个评分。_

## 设置用户追踪

**Python SDK**

使用 `@observe()` 装饰器时：

```python /propagate_attributes(user_id="user_12345")/
from langfuse import observe, propagate_attributes

@observe()
def process_user_request(user_query):
    # Propagate user_id to all child observations
    with propagate_attributes(user_id="user_12345"):
        # All nested observations automatically inherit user_id
        result = process_query(user_query)
        return result
```

直接创建观测时：

```python /propagate_attributes(user_id="user_12345")/
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(
    as_type="span",
    name="process-user-request"
) as root_span:
    # Propagate user_id to all child observations
    with propagate_attributes(user_id="user_12345"):
        # All observations created here automatically have user_id
        with root_span.start_as_current_observation(
            as_type="generation",
            name="generate-response",
            model="gpt-4o"
        ) as gen:
            # This observation automatically has user_id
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

  // Propagate userId to all child observations
  await propagateAttributes(
    {
      userId: "user-123",
    },
    async () => {
      // All observations created here automatically have userId
      // ... your logic ...
    }
  );
});
```

使用 `observe` 包装器时：

```ts /propagateAttributes/
import { observe, propagateAttributes } from "@langfuse/tracing";

// An existing function
const processUserRequest = observe(
  async (userQuery: string) => {
    // Propagate userId to all child observations
    return await propagateAttributes({ userId: "user-123" }, async () => {
      // All nested observations automatically inherit userId
      const result = await processQuery(userQuery);
      return result;
    });
  },
  { name: "process-user-request" }
);

const result = await processUserRequest("some query");
```

更多细节见 [JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide)。

**OpenAI（Python）**

```python /propagate_attributes(user_id="user_12345")/
from langfuse import get_client, propagate_attributes
from langfuse.openai import openai

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="openai-call"):
    # Propagate user_id to all observations including OpenAI generation
    with propagate_attributes(user_id="user_12345"):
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

**Langchain（Python）**

把 `propagate_attributes()` 与 CallbackHandler 一起使用：

```python /propagate_attributes(user_id="user_12345")/
from langfuse import get_client, propagate_attributes
from langfuse.langchain import CallbackHandler

langfuse = get_client()
handler = CallbackHandler()

with langfuse.start_as_current_observation(as_type="span", name="langchain-call"):
    # Propagate user_id to all observations
    with propagate_attributes(user_id="user_12345"):
        # Pass handler to the chain invocation
        chain.invoke(
            {"animal": "dog"},
            config={"callbacks": [handler]},
        )
```

**Langchain（JS/TS）**

把 `propagateAttributes()` 与 CallbackHandler 一起使用：

```ts /propagateAttributes/
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";
import { CallbackHandler } from "@langfuse/langchain";

const langfuseHandler = new CallbackHandler();

await startActiveObservation("langchain-call", async () => {
  // Propagate userId to all observations
  await propagateAttributes(
    {
      userId: "user-123",
    },
    async () => {
      // Pass handler to the chain invocation
      await chain.invoke(
        { input: "<user_input>" },
        { callbacks: [langfuseHandler] }
      );
    }
  );
});
```

## 深链接

你可以通过以下 URL 格式深链接到该视图：`https://<hostname>/project/{projectId}/users/{userId}`

## 相关资源

- 构建[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)，可视化成本、token 用量和追踪数量等用户级指标。
- 要以编程方式查询成本、token 用量和追踪数量这类按用户聚合的指标，请使用 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api)。

## GitHub Discussions
