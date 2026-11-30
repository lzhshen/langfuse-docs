---
title: 会话
description: 把跨多个观测和追踪的 LLM 对话或线程归入同一个会话，回放整个交互过程，用于调试或分析对话。
sidebarTitle: 会话
---

# 会话

与 LLM 应用的大量交互会跨越多个[追踪](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)。Langfuse 中的 `Sessions` 让你把追踪归为一组，并看到整个交互的简易**会话回放**。

你可以用公开的[示例项目](https://langfuse.com/docs/demo)试用这个功能。

_跨多个追踪的示例会话_

_[Video: 把会话读成一次对话](https://static.langfuse.com/docs-videos/session-view.mp4)：四轮支持对话的会话详情视图。点击侧边栏中某一轮的用户消息即可跳转过去，在会话中搜索“pickup”并点击匹配项，再点击某一轮的追踪名称，在侧边面板中打开该追踪。_

在会话视图中，你可以：

- 回放整个交互，以调试或分析对话
- 把会话发布为公开链接分享给他人（[示例](https://langfuse.com/cloud/demo/sessions/lf.docs.conversation.TL4KDlo?utm_source=docs&utm_campaign=demo_project&utm_content=project)）
- 收藏会话，方便之后快速找到
- 在 Langfuse UI 中为会话添加 `scores` 来做标注，记录人工参与的评估结果

## 设置会话

先从在各观测之间传播 `sessionId` 属性开始。`sessionId` 可以是任意小于 200 个字符的 US-ASCII 字符串，用来标识该会话。凡是 `sessionId` 相同的观测都会被归为一组，连同它们所属的追踪一起。如果会话 ID 超过 200 个字符，它会被丢弃。

**Python SDK**

使用 `@observe()` 装饰器时：

```python /propagate_attributes(session_id="your-session-id")/
from langfuse import observe, propagate_attributes

@observe()
def process_request():
    # Propagate session_id to all child observations
    with propagate_attributes(session_id="your-session-id"):
        # All nested observations automatically inherit session_id
        result = process_chat_message()

        return result
```

直接创建观测时：

```python /propagate_attributes(session_id="chat-session-123")/
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(
    as_type="span",
    name="process-chat-message"
) as root_span:
    # Propagate session_id to all child observations
    with propagate_attributes(session_id="chat-session-123"):
        # All observations created here automatically have session_id
        with root_span.start_as_current_observation(
            as_type="generation",
            name="generate-response",
            model="gpt-4o"
        ) as gen:
            # This generation automatically has session_id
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

  // Propagate sessionId to all child observations
  await propagateAttributes(
    {
      sessionId: "session-123",
    },
    async () => {
      // All observations created here automatically have sessionId
      // ... your logic ...
    },
  );
});
```

使用 `observe` 包装器时：

```ts /propagateAttributes/
import { observe, propagateAttributes } from "@langfuse/tracing";

const processChatMessage = observe(
  async (message: string) => {
    // Propagate sessionId to all child observations
    return await propagateAttributes({ sessionId: "session-123" }, async () => {
      // All nested observations automatically inherit sessionId
      const result = await processMessage(message);
      return result;
    });
  },
  { name: "process-chat-message" },
);

const result = await processChatMessage("Hello!");
```

更多细节见 [JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide)。

**OpenAI（Python）**

```python /propagate_attributes(session_id="your-session-id")/
from langfuse import get_client, propagate_attributes
from langfuse.openai import openai

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="openai-call"):
    # Propagate session_id to all observations including OpenAI generation
    with propagate_attributes(session_id="your-session-id"):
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

```python /propagate_attributes(session_id="your-session-id")/
from langfuse import get_client, propagate_attributes
from langfuse.langchain import CallbackHandler

langfuse = get_client()
handler = CallbackHandler()

with langfuse.start_as_current_observation(as_type="span", name="langchain-call"):
    # Propagate session_id to all observations
    with propagate_attributes(session_id="your-session-id"):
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
  // Propagate sessionId to all observations
  await propagateAttributes(
    {
      sessionId: "your-session-id",
    },
    async () => {
      // Pass handler to the chain invocation
      await chain.invoke(
        { input: "<user_input>" },
        { callbacks: [langfuseHandler] },
      );
    },
  );
});
```

**Flowise**

[Flowise 集成](https://langfuse.com/docs/flowise)会自动把 Flowise 的 chatId 映射为 Langfuse 的 sessionId。需要 Flowise 1.4.10 或更高版本。

## 其他功能

- 通过 SDK 或 API 以编程方式添加 `session-level` 评分，例如来自[用户反馈表单](https://langfuse.com/docs/observability/features/user-feedback)、审核检查或对话级 QA 流水线的评分。参见[通过 API/SDK 写入评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk)。
- 如何在 Langfuse 中[评估会话](https://langfuse.com/resources/engineering/evaluating-sessions-conversations)？

## 相关资源

- 如果你需要把跨多个服务的操作归入单条追踪（而不是把多条追踪归为一组），参见[追踪 ID 与分布式追踪](https://langfuse.com/docs/observability/features/trace-ids-and-distributed-tracing)。

## GitHub Discussions
