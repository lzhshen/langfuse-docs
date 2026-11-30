---
title: 用户反馈
description: 收集用户对 LLM 或 agent 输出的反馈，用来改进模型表现与用户满意度。
sidebarTitle: 用户反馈
---

# 用户反馈

用户反馈用来衡量你的 AI 是否真的帮到了用户。用它发现质量问题、构建更好的评估数据集，并基于真实的用户体验排定改进优先级。在 Langfuse 中，反馈以[评分](https://langfuse.com/docs/scores)的形式采集，并关联到追踪。

![用户反馈示例](https://langfuse.com/images/docs/observability/user-feedback-example.png)
![反馈分析](https://langfuse.com/images/docs/observability/user-feedback-score.png)

## 反馈类型

### 显式反馈

用户通过点赞/点踩、星级评分或评论直接评价回答。
| 优点 | 缺点 |
|------|------|
| 对满意度的信号明确 | 回复率低 |
| 实现简单 | 不满意的用户更可能回复 |
| 易于据此行动 | 需要用户操作 |

### 隐式反馈

这类反馈来自用户行为，例如阅读耗时、复制输出、采纳建议或重试查询。

| 优点                 | 缺点             |
| -------------------- | ---------------- |
| 每次交互都有大量信号 | 实现更难         |
| 不需要用户付出精力   | 信号含义模糊     |
| 反映真实的使用情况   | 需要对信号做解读 |

两种反馈在 Langfuse 中都表现为[评分](https://langfuse.com/docs/evaluation/core-concepts)。你可以按评分筛选追踪、构建[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)，或把反馈用作自动化评估的标准答案。

## 快速开始

这个示例演示如何从用 Next.js 与 AI SDK 构建的聊天机器人收集显式用户反馈。完整实现见 [Langfuse Example](https://github.com/langfuse/langfuse-examples/tree/main/applications/user-feedback) 仓库。

### 1. 把追踪 ID 返回给前端

后端把追踪 ID 发给前端，前端才能把反馈关联到该条追踪。

```typescript
// app/api/chat/route.ts
import { getActiveTraceId } from "@langfuse/tracing";

export const POST = observe(async (req: Request) => {
  const result = streamText({
    model: openai('gpt-4o-mini'),
    messages: convertToModelMessages(messages),
  });
  return result.toUIMessageStreamResponse({
    generateMessageId: () => getActiveTraceId() || "",
  });
});
```

### 2. 在前端收集反馈

用 Langfuse Browser SDK 把反馈作为评分发送出去。使用带 [Scores 写入权限](https://langfuse.com/docs/administration/rbac#api-key-permissions)的专用密钥，让它只能提交评分。

```typescript
import { LangfuseBrowserClient } from "@langfuse/browser";

const langfuse = new LangfuseBrowserClient({
  publicKey: process.env.NEXT_PUBLIC_LANGFUSE_PUBLIC_KEY!,
  baseUrl: process.env.NEXT_PUBLIC_LANGFUSE_BASE_URL,
});
function FeedbackButtons({ messageId }: { messageId: string }) {
  const handleFeedback = async (value: number, comment?: string) => {
    await langfuse.score({
      traceId: messageId,
      id: `user-feedback-${messageId}`,
      name: "user-feedback",
      value: value, // 1 for positive, 0 for negative
      dataType: "BOOLEAN",
      comment: comment,
    });
  };
  return (
    <div>
      <button onClick={() => handleFeedback(1)}>:+1:</button>
      <button onClick={() => handleFeedback(0)}>:-1:</button>
    </div>
  );
}
```

### 3. 在 Langfuse 中查看反馈

反馈会作为评分出现在追踪上。你可以按 `user-feedback < 1` 筛选，找出评价较低的回答。

![反馈分析](https://langfuse.com/images/docs/observability/user-feedback-score.png)

## 服务端反馈

需要时从后端记录反馈，例如在用户问卷或后续交互之后。你也可以用它记录隐式反馈信号，例如工单关闭或任务成功完成。

```python
from langfuse import get_client
langfuse = get_client()

# Check if customer support ticket was resolved successfully
ticket_status = checkIfTicketClosed(ticket_id="ticket-456")
if ticket_status.is_closed:
    langfuse.create_score(
        trace_id=ticket_status.trace_id,
        name="ticket-resolution",
        value=1,
        comment=f"Ticket closed successfully after {ticket_status.resolution_time}"
    )
else:
    langfuse.create_score(
        trace_id=ticket_status.trace_id,
        name="ticket-resolution",
        value=0,
        comment=f"Ticket escalated to human agent"
    )
```

## 用 LLM-as-a-Judge 做隐式反馈

用 LLM 作为裁判，自动评估每个回答在用户情绪、满意度或参与度等方面的表现。这样无需用户介入，你就能收集到大规模的反馈。

![LLM-as-a-Judge 评估语气](https://langfuse.com/images/docs/observability/llm-as-a-judge-feedback.png)

实现方式与示例见 [LLM-as-a-Judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)。

## 示例应用

[user-feedback 示例](https://github.com/langfuse/langfuse-examples/tree/main/applications/user-feedback)展示了一套完整的 Next.js 实现，包含：

- OpenTelemetry 追踪
- 点赞/点踩，支持可选评论
- 跨多次对话的会话追踪

## 相关内容

端到端流程从挑选信号到据其行动，见[如何搭建用户反馈闭环](https://langfuse.com/guides/user-feedback-loop)指南。要把收集到的反馈变成回归测试和裁判校准数据，见[如何把用户反馈变成评估数据集](https://langfuse.com/resources/engineering/user-feedback-to-evaluation-datasets)。
