---
title: 追踪 URL
description: 每条追踪都有唯一的 URL，你可以用它与他人分享，或直接访问。
sidebarTitle: 追踪 URL
---

# 追踪 URL

每条追踪都有唯一的 URL，你可以用它与他人分享，或直接访问。

## 获取追踪 URL

有时直接在 SDK 里拿到追踪 URL 会很有用。例如，把它加进日志，或在 notebook 中运行实验时直接打开查看。

**Python SDK**

使用 `@observe()` 装饰器时：

```python
from langfuse import observe, get_client

@observe()
def process_data():
    langfuse = get_client()

    # Get the URL of the current trace
    trace_url = langfuse.get_trace_url()
    print(f"View trace at: {trace_url}")

    # or pass the trace id
    trace_id = langfuse.get_current_trace_id()
    trace_url = langfuse.get_trace_url(trace_id=trace_id)
```

使用上下文管理器时：

```python
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="process-request") as span:
    # Get the URL of this trace
    trace_url = langfuse.get_trace_url()
    print(f"View trace at: {trace_url}")

    # or pass the trace id
    trace_id = langfuse.get_current_trace_id()
    trace_url = langfuse.get_trace_url(trace_id=trace_id)
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";
import { startObservation } from "@langfuse/tracing";

const langfuse = new LangfuseClient();

const rootSpan = startObservation("my-trace");
const traceUrl = await langfuse.getTraceUrl(rootSpan.traceId);

console.log("Trace URL: ", traceUrl);
```

**Langchain（JS/TS）**

借助 Langfuse SDK 与 Langchain 集成的互操作性，获取追踪的 URL（[互操作文档](https://langfuse.com/integrations/frameworks/langchain#interoperability)）。

```ts
import { CallbackHandler } from "@langfuse/langchain";
import { startActiveObservation } from "@langfuse/tracing";
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
const langfuseHandler = new CallbackHandler();

await startActiveObservation("langchain-call", async (span) => {
  await chain.invoke(
    { input: "<user_input>" },
    { callbacks: [langfuseHandler] },
  );

  // Get the trace URL
  const traceUrl = await langfuse.getTraceUrl(span.traceId);
  console.log("Trace URL: ", traceUrl);
});
```

## 通过 URL 分享追踪

默认情况下，只有你 Langfuse 项目的成员才能查看某条追踪。

你可以把追踪设为 `public`，通过公开链接分享它。这样其他人无需登录，也不必是你 Langfuse 项目的成员，就能查看这条追踪。

_示例：https://cloud.langfuse.com/project/clkpwwm0m000gmm094odg11gi/traces/2d6b96f2-0a4d-4366-99a5-1ad558c66e99_

**Langfuse UI**

_[视频：公开分享一条追踪](https://static.langfuse.com/docs-videos/share-trace.mp4)：追踪详情页。在追踪页头打开「⋯」（更多操作）菜单，点击「Make Public」；提示条会确认「Trace shared publicly」，并说明链接已复制。再次打开该菜单，会出现「Copy share link」和「Unshare」。_

**Python SDK**

使用 `@observe()` 装饰器时：

```python
from langfuse import observe, get_client

@observe()
def process_data():
    langfuse = get_client()

    # Make the current trace public
    langfuse.set_current_trace_as_public()
```

使用上下文管理器时：

```python
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="process-request") as span:
    # Make this trace public
    span.set_trace_as_public()

    # Get the URL to share
    trace_id = langfuse.get_current_trace_id()
    trace_url = langfuse.get_trace_url(trace_id=trace_id)
    print(f"Share this trace at: {trace_url}")
```

**JS/TS SDK**

```ts /setTraceAsPublic/
import { startObservation } from "@langfuse/tracing";

const rootSpan = startObservation("my-trace");

rootSpan.setTraceAsPublic();

rootSpan.end();
```

### 关闭公开分享

**这个功能在哪里可用？**

| 方案        | 可用性              |
| ----------- | ------------------- |
| Hobby       | 不可用              |
| Core        | 不可用              |
| Pro         | 需要 Teams 附加组件 |
| Enterprise  | 可用                |
| Self Hosted | Enterprise Edition  |

组织所有者和管理员可以在 **Organization settings** → **General** 中关闭 **Public sharing**。关闭期间，追踪和会话都无法设为公开，已有的分享链接会显示与私有追踪相同的错误。

Langfuse 会记录哪些追踪和会话被分享过。当你重新开启公开分享后，它们的链接会重新生效，包括那些在关闭期间被 SDK 标记为公开的追踪。如果想保留某一条的私有状态，请在重新开启分享前打开它并点击 **Unshare**。

自托管实例可以用 [`LANGFUSE_DISABLE_PUBLIC_SHARING`](https://langfuse.com/self-hosting/administration/ui-customization#public-sharing) 为所有组织关闭公开分享。
