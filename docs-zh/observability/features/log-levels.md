---
title: 日志级别
description: 用日志级别控制日志的详细程度，并突出显示错误与警告。
sidebarTitle: 日志级别
---

# 日志级别

一个追踪可能包含大量观测（[数据模型](https://langfuse.com/docs/tracing#introduction-to-traces-in-langfuse)）。你可以用 `level` 属性区分观测的重要性，从而控制追踪的详细程度，并突出显示错误与警告。可用的 `levels`：`DEBUG`、`DEFAULT`、`WARNING`、`ERROR`。

除了级别，你还可以加上 `statusMessage`，提供额外的上下文。

  ![追踪的日志级别与 statusMessage](https://langfuse.com/images/docs/trace-log-level.png)

**Python SDK**

使用 [`@observe()` 装饰器](https://langfuse.com/docs/sdk/python/decorators)时：

```python
from langfuse import observe, get_client

@observe()
def my_function():
    langfuse = get_client()

    # ... processing logic ...
    # Update the current observation with a warning level
    langfuse.update_current_span(
        level="WARNING",
        status_message="This is a warning"
    )
```

直接创建[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)时：

```python
from langfuse import get_client

langfuse = get_client()

# Using context managers (recommended)
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    # Set level and status message on creation
    with span.start_as_current_observation(
        name="potentially-risky-operation",
        level="WARNING",
        status_message="Operation may fail"
    ) as risky_span:
        # ... do work ...

        # Or update level and status message later
        risky_span.update(
            level="ERROR",
            status_message="Operation failed with unexpected input"
        )

# You can also update the currently active observation without a direct reference
with langfuse.start_as_current_observation(as_type="span", name="another-operation"):
    # ... some processing ...
    langfuse.update_current_span(
        level="DEBUG",
        status_message="Processing intermediate results"
    )
```

创建 generation 时也可以设置级别：

```python
langfuse = get_client()

with langfuse.start_as_current_observation(
    as_type="generation",
    name="llm-call",
    model="gpt-4o",
    level="DEFAULT"  # Default level
) as generation:
    # ... make LLM call ...

    if error_detected:
        generation.update(
            level="ERROR",
            status_message="Model returned malformed output"
        )
```

**JS/TS SDK**

使用上下文管理器时：

```ts
import { startActiveObservation, startObservation } from "@langfuse/tracing";

await startActiveObservation("context-manager", async (span) => {
  span.update({
    input: { query: "What is the capital of France?" },
  });

  updateActiveObservation({
    level: "WARNING",
    statusMessage: "This is a warning",
  });
});
```

使用 `observe` 包装器时：

```ts
import { observe, updateActiveObservation } from "@langfuse/tracing";

// An existing function
async function fetchData(source: string) {
  updateActiveObservation({
    level: "WARNING",
    statusMessage: "This is a warning",
  });

  // ... logic to fetch data
  return { data: `some data from ${source}` };
}

// Wrap the function to trace it
const tracedFetchData = observe(fetchData, {
  name: "observe-wrapper",
});

const result = await tracedFetchData("API");
```

手动创建观测时：

```ts
import { startObservation } from "@langfuse/tracing";

const span = startObservation("manual-observation", {
  input: { query: "What is the capital of France?" },
});

span.update({
  level: "WARNING",
  statusMessage: "This is a warning",
});

span.update({ output: "Paris" }).end();
```

更多细节见 [JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide)。

**OpenAI SDK**

使用 [OpenAI SDK 集成](https://langfuse.com/integrations/model-providers/openai-py)时，`level` 和 `statusMessage` 会根据 OpenAI API 的响应自动设置。见[示例](https://langfuse.com/integrations/model-providers/openai-py)。

**Langchain**

使用 [LangChain 集成](https://langfuse.com/integrations/frameworks/langchain)时，LangChain 流水线中的每一步都会自动设置 `level` 和 `statusMessage`。

## 级别的存储与映射

`level` 以 `DEBUG`、`DEFAULT`、`WARNING`、`ERROR` 四个字符串之一存储并返回。它没有数值编码：Observations API、导出和筛选都使用这些确切的字符串，而 `level` 是 [Observations API](https://langfuse.com/docs/api-and-data-platform/features/public-api#observations-filters) 的固定筛选参数之一。未带级别摄取进来的观测会以 `DEFAULT` 存储。

通过 [OpenTelemetry 端点](https://langfuse.com/integrations/native/opentelemetry)发送 span 时，Langfuse 按以下顺序推导级别：

1. span 属性 `langfuse.observation.level`（如果存在）。匹配不区分大小写，并接受常见别名：`TRACE` 和 `VERBOSE` 映射为 `DEBUG`；`INFO`、`LOG`、`NOTICE`、`OK` 和 `SUCCESS` 映射为 `DEFAULT`；`WARN` 映射为 `WARNING`；`FATAL` 和 `CRITICAL` 映射为 `ERROR`。无法识别的值会被忽略，并继续套用下一条规则。
2. 否则，如果 span 的 OpenTelemetry 状态码是 `ERROR`，其级别就是 `ERROR`。
3. 否则为 `DEFAULT`。

`statusMessage` 取自 `langfuse.observation.status_message` 属性，取不到时回退到 span 的 OpenTelemetry 状态消息。OpenTelemetry 日志记录的严重级别字段（`SeverityNumber`、`SeverityText`）不会被读取；当你需要 `DEFAULT` 或 `ERROR` 之外的级别时，请设置 span 属性。

## 按日志级别筛选追踪

查看单条追踪时，你可以按日志级别筛选其中的观测。

_[视频：显示与隐藏 DEBUG 观测](https://static.langfuse.com/docs-videos/250210-trace-log-level-filter.mp4)：LangGraph 追踪的详情页。树中提示“DEFAULT 级别以下有 5 个隐藏观测”；点击“Show all”显示 DEBUG span。打开树的“⋯”菜单 > “Min Level”，选择 DEFAULT 即可再次隐藏它们。_

## GitHub Discussions
