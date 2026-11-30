---
title: 环境
description: 配置环境，按环境组织你的追踪、观测与评分。
sidebarTitle: 环境
---

# 环境

环境让你按不同场景组织追踪、观测与评分，例如 production、staging 或 development。这带来以下好处：

- 在同一个项目里把开发和生产数据分开
- 按环境筛选和分析数据
- 在不同环境间复用数据集和提示词

## 筛选

在 Langfuse UI 中，你可以使用导航栏的环境筛选器按环境筛选事件。该筛选器对 Langfuse 的所有视图生效。

在 API 上按环境筛选的细节，参见[API 参考](https://langfuse.com/docs/api)。

_[视频：按环境筛选](https://static.langfuse.com/docs-videos/environments.mp4)：首页仪表盘。打开 Env 筛选器并选择 production，让每个图表只显示生产数据。然后打开 Tracing，在筛选侧边栏的 Environment 下点击 staging 旁边的「Only」。_

## 管理环境

环境在第一次用某个 `environment` 值摄取数据时创建，之后持久存在。目前无法通过 UI 删除或重命名环境。

关于如何在多个项目和阶段间组织、隔离并使用多个环境，参见常见问题：[管理不同的环境](https://langfuse.com/faq/all/managing-different-environments)。

## 配置环境

你可以通过设置 `LANGFUSE_TRACING_ENVIRONMENT` 环境变量（推荐）或使用客户端初始化时的 `environment` 参数来配置环境。
如果两者都指定，初始化参数的优先级更高。
如果两者都未指定，默认环境是 `default`。

在 Python SDK 中，你还可以用 `propagate_attributes(environment="...")` 为特定的追踪作用域设置环境。当环境属于传入的请求而不是服务进程本身时，这很有用，例如一个共享的 LLM 代理同时处理来自 development、staging、QA 和 production 的请求。使用 `as_baggage=True` 可以把该环境跨服务边界传播。

### 命名约束

环境必须是一个符合该正则模式的字符串：`^(?!langfuse)[a-z0-9-_]+$`，且最多 40 个字符。

这表示：

- 不能以「langfuse」开头
- 只能包含小写字母、数字、连字符和下划线

### 数据模型

`environment` 属性在 Langfuse 的所有事件上都可用：

- 追踪
- [观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)
- 评分
- 会话

更多细节参见[数据模型](https://langfuse.com/docs/observability/data-model)。

**Python SDK**

```python
from langfuse import get_client, observe, propagate_attributes
import os

# Set the environment variable
# Alternatively, set via .env file and load via dotenv
os.environ["LANGFUSE_TRACING_ENVIRONMENT"] = "production"

# Get the client (will use environment variable)
langfuse = get_client()

# All operations will now be associated with the "production" environment
with langfuse.start_as_current_observation(as_type="span", name="my-operation") as span:
    # Your code here
    pass

@observe
def main():
    return "Hello"

main()

# For request-scoped environments, propagate the environment explicitly.
# This maps to the first-class langfuse.environment field.
with langfuse.start_as_current_observation(as_type="span", name="proxy-request"):
    with propagate_attributes(environment="staging"):
        # All child observations created here are associated with staging.
        pass
```

**JS/TS SDK**

通过环境变量设置 Langfuse 环境：

```bash
export LANGFUSE_TRACING_ENVIRONMENT=production
```

**OpenTelemetry**

使用 [OpenTelemetry](https://langfuse.com/docs/opentelemetry/get-started) 时，你可以用以下任意属性设置环境：

- `langfuse.environment`
- `deployment.environment.name`
- `deployment.environment`

要全局设置环境属性，可以使用资源属性：`os.environ["OTEL_RESOURCE_ATTRIBUTES"] = "langfuse.environment=staging"`。

或者，你也可以按 span 设置环境：

```python
from opentelemetry import trace
from opentelemetry.trace import Status, StatusCode

tracer = trace.get_tracer(__name__)

with tracer.start_as_current_observation("my-operation") as span:
    # Set environment using Langfuse-specific attribute
    span.set_attribute("langfuse.environment", "staging")

    # Or using OpenTelemetry convention
    span.set_attribute("deployment.environment.name", "staging")
```

**OpenAI (Python)**

使用 **Python SDK** 时，客户端初始化时提供的环境会应用到所有事件的输入和输出，无论你使用的是哪个 Langfuse 维护的集成。

更多细节参见 Python SDK 标签页。

使用 [OpenAI SDK 集成](https://langfuse.com/integrations/model-providers/openai-py)时：

```python
from langfuse import Langfuse
from langfuse.openai import openai

# Either set the environment variable or configure the Langfuse client
os.environ["LANGFUSE_TRACING_ENVIRONMENT"] = "production"

langfuse = Langfuse(environment="production")

# the integration will use the instantiated client under the hood
completion = openai.chat.completions.create(
  model="gpt-3.5-turbo",
  messages=[
    {"role": "system", "content": "You are a calculator."},
    {"role": "user", "content": "1 + 1 = "}],
)
```

**OpenAI (JS/TS)**

```bash filename=".env"
LANGFUSE_TRACING_ENVIRONMENT=production
```

```ts
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";

const openai = observeOpenAI(new OpenAI());
```

更多细节参见 [OpenAI 集成 (JS/TS)](https://langfuse.com/integrations/model-providers/openai-js)。

**Langchain (Python)**

使用 **Python SDK** 时，客户端初始化时提供的环境会应用到所有事件的输入和输出，无论你使用的是哪个 Langfuse 维护的集成。

更多细节参见 Python SDK 标签页。

```python
from langfuse.langchain import CallbackHandler

# Set the environment via environment variable before initializing the client
os.environ["LANGFUSE_TRACING_ENVIRONMENT"] = "production"
handler = CallbackHandler()
```

**Langchain (JS/TS)**

环境在 `LangfuseSpanProcessor` 上配置（或通过 `LANGFUSE_TRACING_ENVIRONMENT` 环境变量配置），`CallbackHandler` 创建的 LangChain span 会自动流经它：

```ts
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { CallbackHandler } from "@langfuse/langchain";

const sdk = new NodeSDK({
  spanProcessors: [
    new LangfuseSpanProcessor({
      environment: "production",
    }),
  ],
});
sdk.start();

const handler = new CallbackHandler();
```

更多细节参见 [Langchain 集成 (JS/TS)](https://langfuse.com/integrations/frameworks/langchain)。

**Vercel AI SDK (JS/TS)**

使用 [Vercel AI SDK 集成](https://langfuse.com/integrations/frameworks/vercel-ai-sdk)时：

```ts filename="instrumentation.ts" {/environment: "production"/}
import { registerOTel } from "@vercel/otel";
import { LangfuseSpanProcessor } from "@langfuse/otel";

export function register() {
  registerOTel({
    serviceName: "langfuse-vercel-ai-nextjs-example",
    spanProcessors: [new LangfuseSpanProcessor({ environment: "production" })],
  });
}
```

## 最佳实践

1. **统一的环境名称**：在应用中使用一致的环境名称，让筛选和分析更容易。
2. **按环境分析**：用环境分析和对比不同部署阶段的指标。
3. **测试**：为测试使用单独的环境，避免污染生产数据。

## GitHub 讨论
