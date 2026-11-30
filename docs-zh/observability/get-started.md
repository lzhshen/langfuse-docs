---
title: 快速开始
seoTitle: 快速开始使用 LLM 追踪
description: 在深入了解全部平台功能之前，用几分钟时间通过 Langfuse 上手 LLM 可观测性。
---

# 开始使用追踪

本指南带你完成第一条追踪（trace）到 Langfuse 的数据摄取。如果你想先理解什么是追踪、它为什么重要，请先阅读[可观测性概述](https://langfuse.com/docs/observability/overview)。关于追踪在 Langfuse 中的结构以及后台的运行方式，参见[核心概念](https://langfuse.com/docs/observability/data-model)。

Langfuse 是开源的。你可以使用 [Langfuse Cloud](https://langfuse.com/cloud)（由 Langfuse 托管、有免费套餐、无需自己运行基础设施），也可以[自托管](https://langfuse.com/self-hosting) Langfuse。两种方式的埋点（instrumentation）代码完全相同。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

## 通过 agent 安装

安装 [Langfuse Agent Skill](https://github.com/langfuse/skills)，让你的编码 agent 访问 Langfuse 的全部功能。如果你的 agent 支持 MCP，请再添加 [Langfuse Docs MCP server](https://langfuse.com/docs/docs-mcp)（`https://langfuse.com/api/mcp`，无需认证），这样它在工作时就能查询最新的文档。

**向你的编码 agent 提问**

把你的编码 agent 指向 [GitHub 仓库](https://github.com/langfuse/skills)，让它安装该 skill，并指示它开始接入追踪。

```txt filename="Agent instruction"
Install the Langfuse Agent Skill from github.com/langfuse/skills
and use it to add tracing to this application with Langfuse
following best practices.
```

**Langfuse MCP**

_**要求** MCP 客户端支持 [MCP skills](https://modelcontextprotocol.io/extensions/skills/overview)（例如 Claude Code 2.1.331 或更高版本），并具备项目级 API 密钥对。_

连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)，即可自动加载内置的 skill：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
# EU region
export LANGFUSE_HOST="https://cloud.langfuse.com"
# US region: https://us.cloud.langfuse.com
# Japan region: https://jp.cloud.langfuse.com
# HIPAA region: https://hipaa.cloud.langfuse.com
# Self-hosted: your deployment URL

claude mcp add --transport http langfuse "$LANGFUSE_HOST/api/public/mcp" \
  --header "Authorization: Basic $(printf '%s:%s' "$LANGFUSE_PUBLIC_KEY" "$LANGFUSE_SECRET_KEY" | base64 | tr -d '\n')"
```

其他 MCP 客户端请参见 [MCP server 设置](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#set-up)。

然后向你的 agent 提问：

```txt filename="Agent instruction"
Add tracing to this application with Langfuse following best practices.
```

**Cursor 插件**

Langfuse 提供了一个 [Cursor 插件](https://cursor.com/docs/plugins)，其中已自动包含该 skill。

[在 Cursor 中安装插件](https://cursor.com/marketplace/langfuse)

然后向你的 agent 提问：

```txt filename="Agent instruction"
Add tracing to this application with Langfuse following best practices.
```

**手动安装**

通过 npm（[skills CLI](https://www.npmjs.com/package/skills)）安装：

```bash
npx skills add langfuse/skills --skill "langfuse"
```

如果你想直接指定某个 agent：

```bash
npx skills add langfuse/skills --skill "langfuse" --agent "<agent-id>"
```

<Details>
<Summary>你也可以手动克隆该 skill</Summary>

1. 把仓库克隆到一个稳定的位置

```bash
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
```

2. 确认你的 agent 的 skills 目录已存在

```bash
mkdir -p /path/to/<agent-skill-root>/skills
```

3. 为 skill 目录创建符号链接

```bash
ln -s /path/to/langfuse-skills/skills/langfuse /path/to/<agent-skill-root>/skills/langfuse
```

</Details>

然后向你的 agent 提问：

```txt filename="Agent instruction"
Add tracing to this application with Langfuse following best practices.
```

## 手动安装

本指南帮助你手动接入 Langfuse 追踪。

<Steps>
### 获取 API 密钥

1.  [创建 Langfuse 账号](https://cloud.langfuse.com/auth/sign-up)或[自托管 Langfuse](https://langfuse.com/self-hosting)。
2.  在项目设置中创建新的 API 凭证。

### 摄取第一条追踪

Python SDK 需要 Python 3.11 或更高版本，JS/TS SDK 需要 Node.js 22 或更高版本。在更低版本上，包管理器会静默安装一个更旧的 SDK 主版本。

选择你的框架、SDK 或 OpenTelemetry 方案开始接入。如果你的应用已经在发送 OTEL span，请从 OpenTelemetry 指南开始。（Langfuse 把 span 称为[观测（observation）](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)；`span` 本身也是一种具体的观测类型。）

**OpenAI SDK (Python)**

Langfuse 的 OpenAI SDK 是 OpenAI 客户端的直接替换，它会自动记录你的模型调用，无需改变你写代码的方式。如果你已经在使用 OpenAI Python SDK，只需做最小的改动就能开始使用 Langfuse。

先安装 Langfuse SDK 和 OpenAI SDK。Langfuse 封装器使用你安装的 OpenAI 客户端，并在后台发送追踪。

```bash
pip install langfuse openai
```

把 Langfuse 凭证设置为环境变量，让 SDK 知道写入哪个项目。

```bash filename=".env"
LANGFUSE_SECRET_KEY="sk-lf-..."
LANGFUSE_PUBLIC_KEY="pk-lf-..."
LANGFUSE_BASE_URL="https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

SDK 读取的是环境变量，而不是文件本身，所以先用 `set -a; . ./.env; set +a` 把文件加载到你的 shell 中。

把常规的 OpenAI 导入换成 Langfuse 的 OpenAI 直接替换版。它的行为与常规 OpenAI 客户端一致，同时为你记录每一次调用。

```python
from langfuse.openai import openai
```

像平常一样使用 OpenAI SDK。封装器会捕获提示词、模型和输出，并把它们全部转发到 Langfuse。

```python
completion = openai.chat.completions.create(
  name="test-chat",
  model="gpt-4o",
  messages=[
      {"role": "system", "content": "You are a very accurate calculator. You output only the result of the calculation."},
      {"role": "user", "content": "1 + 1 = "}],
  metadata={"someMetadataKey": "someValue"},
)
```

- [完整的 OpenAI SDK 文档](https://langfuse.com/integrations/model-providers/openai-py)
- [Notebook 示例](https://colab.research.google.com/github/langfuse/langfuse-docs/blob/main/cookbook/integration_openai_sdk.ipynb)

**OpenAI SDK (JS/TS)**

Langfuse 的 JS/TS OpenAI SDK 封装了官方客户端，使你的模型调用被自动追踪并发送到 Langfuse。如果你已经在使用 OpenAI JavaScript SDK，只需做最小的改动就能开始使用 Langfuse。

先安装 Langfuse 的 OpenAI 封装器。它扩展官方客户端，在后台发送追踪。

**安装包**

安装 Langfuse 的 OpenAI 封装器、官方 OpenAI SDK，以及追踪所需的 Langfuse OpenTelemetry 集成。

```sh
npm install @langfuse/openai openai @langfuse/otel
```

**添加凭证**

把 Langfuse 凭证添加到环境变量，让 SDK 知道写入哪个项目。

```bash filename=".env"
LANGFUSE_SECRET_KEY = "sk-lf-..."
LANGFUSE_PUBLIC_KEY = "pk-lf-..."
LANGFUSE_BASE_URL = "https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

**初始化 OpenTelemetry**

安装 OpenTelemetry SDK，Langfuse 集成在底层使用它来捕获每次 OpenAI 调用的数据。

```bash
npm install "@opentelemetry/sdk-node@>=0.202.0 <0.300.0"
```

接下来初始化 Node SDK。你可以在专门的 instrumentation 文件中完成，也可以直接在主文件顶部完成。

**内联初始化**

内联初始化是最简单的上手方式。它适用于主文件最先执行、导入顺序清晰的项目。

现在可以初始化 `LangfuseSpanProcessor` 并启动 SDK。`LangfuseSpanProcessor` 负责把收集到的数据发送到你的 Langfuse 项目。

重要：先启动 SDK，再初始化需要被追踪的逻辑，以免数据丢失。

```ts
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

**埋点文件**

当你使用的框架启动顺序复杂（Next.js、serverless、打包工具），或者你希望有一个干净、可预测的位置来保证追踪总是最先初始化时，通常更适合使用 instrumentation 文件。

创建一个 `instrumentation.ts` 文件，由它设置*收集器*（collector），该收集器负责汇聚每次 OpenAI 调用的数据。`LangfuseSpanProcessor` 负责把收集到的数据发送到你的 Langfuse 项目。

```ts filename="instrumentation.ts" /LangfuseSpanProcessor/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

先导入 `instrumentation.ts` 文件，这样后续所有导入都在追踪已启用的状态下运行。

```ts filename="index.ts"
import "./instrumentation"; // Must be the first import
```

包装你常用的 OpenAI 客户端。此后每个 OpenAI 请求都会被自动采集并转发到 Langfuse。

**包装 OpenAI 客户端**

```ts
import OpenAI from "openai";
import { observeOpenAI } from "@langfuse/openai";

const openai = observeOpenAI(new OpenAI());

const res = await openai.chat.completions.create({
    messages: [{ role: "system", content: "Tell me a story about a dog." }],
    model: "gpt-4o",
    max_tokens: 300,
});
```

- [完整的 OpenAI SDK 文档](https://langfuse.com/integrations/model-providers/openai-js)

**Vercel AI SDK**

Langfuse 的 Vercel AI SDK 集成使用 OpenTelemetry 自动追踪你的 AI 调用。如果你已经在使用 Vercel AI SDK，只需做最小的改动就能开始使用 Langfuse。

**安装包**

安装 AI SDK 7、OpenTelemetry 以及 Langfuse 集成包。

```bash
npm install ai @ai-sdk/openai @langfuse/vercel-ai-sdk @langfuse/tracing @langfuse/otel "@opentelemetry/sdk-node@>=0.202.0 <0.300.0"
```

**添加凭证**

把 Langfuse 凭证设置为环境变量，让 SDK 知道写入哪个项目。

```bash filename=".env"
LANGFUSE_SECRET_KEY = "sk-lf-..."
LANGFUSE_PUBLIC_KEY = "pk-lf-..."
LANGFUSE_BASE_URL = "https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

**用 Langfuse 初始化 OpenTelemetry**

用 Langfuse span processor 设置 OpenTelemetry SDK，并在应用启动时注册一次 Langfuse Vercel AI SDK 遥测集成。

```typescript
import { registerTelemetry } from "ai";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseVercelAiSdkIntegration } from "@langfuse/vercel-ai-sdk";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();

registerTelemetry(new LangfuseVercelAiSdkIntegration());
```

**运行 AI SDK 调用**

遥测注册之后，AI SDK 7 默认会发出遥测数据。用 `telemetry` 设置函数名、包含选定的运行时上下文字段，或者为某次调用关闭遥测。

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

const { text } = await generateText({
  model: openai("gpt-5.1"),
  prompt: "What is the weather like today?",
  telemetry: {
    functionId: "weather-chat",
  },
});
```

- [完整的 Vercel AI SDK 文档](https://langfuse.com/integrations/frameworks/vercel-ai-sdk)

**LangChain (Python)**

Langfuse 的 LangChain 集成使用回调处理器（callback handler）记录追踪并发送到 Langfuse。如果你已经在使用 LangChain，只需做最小的改动就能开始使用 Langfuse。

先安装 Langfuse SDK 和你的 LangChain SDK。

```bash
pip install langfuse langchain-openai
```

把 Langfuse 凭证添加为环境变量，让回调处理器知道写入哪个项目。

```bash filename=".env"
LANGFUSE_SECRET_KEY="sk-lf-..."
LANGFUSE_PUBLIC_KEY="pk-lf-..."
LANGFUSE_BASE_URL="https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

初始化 Langfuse 回调处理器。LangChain 有自己的一套回调系统，Langfuse 监听这些回调来记录你的链和 LLM 正在做什么。

```python
from langfuse.langchain import CallbackHandler

langfuse_handler = CallbackHandler()
```

把 Langfuse 回调处理器添加到你的链中。Langfuse 回调处理器接入 LangChain 的事件系统。链每次运行或 LLM 每次被调用时，LangChain 都会发出事件，处理器把这些事件转成 Langfuse 中的追踪和观测。

```python {10}
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

llm = ChatOpenAI(model_name="gpt-4o")
prompt = ChatPromptTemplate.from_template("Tell me a joke about {topic}")
chain = prompt | llm

response = chain.invoke(
    {"topic": "cats"},
    config={"callbacks": [langfuse_handler]})
```

- [完整的 LangChain SDK 文档](https://langfuse.com/integrations/frameworks/langchain)
- [Notebook](https://colab.research.google.com/github/langfuse/langfuse-docs/blob/main/cookbook/integration_langchain.ipynb)

**LangChain (JS/TS)**

Langfuse 的 LangChain 集成使用回调处理器记录追踪并发送到 Langfuse。如果你已经在使用 LangChain，只需做最小的改动就能开始使用 Langfuse。

先安装 Langfuse 核心 SDK 和 LangChain 集成。

```bash
npm install @langfuse/langchain @langfuse/otel langchain @langchain/core @langchain/openai zod
```

把 Langfuse 凭证添加为环境变量，让集成知道该把追踪发送到哪个项目。

```bash filename=".env"
LANGFUSE_SECRET_KEY = "sk-lf-..."
LANGFUSE_PUBLIC_KEY = "pk-lf-..."
LANGFUSE_BASE_URL = "https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

**初始化 OpenTelemetry**

安装 OpenTelemetry SDK，Langfuse 集成在底层使用它来捕获每次 OpenAI 调用的数据。

```bash
npm install "@opentelemetry/sdk-node@>=0.202.0 <0.300.0"
```

接下来初始化 Node SDK。你可以在专门的 instrumentation 文件中完成，也可以直接在主文件顶部完成。

**内联初始化**

内联初始化是最简单的上手方式。它适用于主文件最先执行、导入顺序清晰的项目。

现在可以初始化 `LangfuseSpanProcessor` 并启动 SDK。`LangfuseSpanProcessor` 负责把收集到的数据发送到你的 Langfuse 项目。

重要：先启动 SDK，再初始化需要被追踪的逻辑，以免数据丢失。

```ts
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

**埋点文件**

当你使用的框架启动顺序复杂（Next.js、serverless、打包工具），或者你希望有一个干净、可预测的位置来保证追踪总是最先初始化时，通常更适合使用 instrumentation 文件。

创建一个 `instrumentation.ts` 文件，由它设置*收集器*（collector），该收集器负责汇聚每次 OpenAI 调用的数据。`LangfuseSpanProcessor` 负责把收集到的数据发送到你的 Langfuse 项目。

```ts filename="instrumentation.ts" /LangfuseSpanProcessor/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

先导入 `instrumentation.ts` 文件，这样后续所有导入都在追踪已启用的状态下运行。

```ts filename="index.ts"
import "./instrumentation"; // Must be the first import
```

最后，初始化 Langfuse 的 `CallbackHandler` 并把它添加到你的链中。`CallbackHandler` 监听 LangChain agent 的动作，并把这些信息准备好发送到 Langfuse。

```typescript
import { CallbackHandler } from "@langfuse/langchain";

// Initialize the Langfuse CallbackHandler
const langfuseHandler = new CallbackHandler();
```

`{ callbacks: [langfuseHandler] }` 这一行负责把 `CallbackHandler` 挂载到 agent 上。

```typescript /{ callbacks: [langfuseHandler] }/
import { createAgent, tool } from "langchain";
import * as z from "zod";

const getWeather = tool(
  (input) => `It's always sunny in ${input.city}!`,
  {
    name: "get_weather",
    description: "Get the weather for a given city",
    schema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
  }
);

const agent = createAgent({
  model: "openai:gpt-5-mini",
  tools: [getWeather],
});

console.log(
    await agent.invoke(
        { messages: [{ role: "user", content: "What's the weather in San Francisco?" }] },
        { callbacks: [langfuseHandler] }
    )
);
```

- [完整的 Langchain SDK 文档](https://langfuse.com/integrations/frameworks/langchain)

**Python SDK**

Langfuse Python SDK 让你完全掌控应用的埋点方式，并且可以与任何其他框架一起使用。

**1. 安装包：**

```bash
pip install langfuse
```

**2. 添加凭证：**

```bash filename=".env"
LANGFUSE_SECRET_KEY="sk-lf-..."
LANGFUSE_PUBLIC_KEY="pk-lf-..."
LANGFUSE_BASE_URL="https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

SDK 读取的是环境变量，而不是文件本身，所以先用 `set -a; . ./.env; set +a` 把文件加载到你的 shell 中。

**3. 为你的应用添加埋点：**

埋点的意思是添加代码来记录应用中正在发生的事情，以便发送到 Langfuse。使用 Python SDK 为代码添加埋点有三种主要方式。

本例中我们使用[上下文管理器](https://langfuse.com/docs/observability/sdk/instrumentation#context-manager)。你也可以使用[装饰器](https://langfuse.com/docs/observability/sdk/instrumentation#observe-wrapper)，或者创建[手动观测](https://langfuse.com/docs/observability/sdk/instrumentation#manual-observations)。

```python
from langfuse import get_client

langfuse = get_client()

# Raises an error that names invalid credentials if the keys or the host are wrong
langfuse.auth_check()

# Create a span using a context manager
with langfuse.start_as_current_observation(as_type="span", name="process-request") as span:
    # Your processing logic here
    span.update(output="Processing complete")

    # Create a nested generation for an LLM call
    with langfuse.start_as_current_observation(as_type="generation", name="llm-response", model="gpt-3.5-turbo") as generation:
        # Your LLM call logic here
        generation.update(output="Generated response")

# All spans are automatically closed when exiting their context blocks


# Flush events in short-lived applications
langfuse.flush()
```

_[什么时候应该调用 `langfuse.flush()`？](https://langfuse.com/docs/observability/data-model#background-processing)_

**4. 运行你的应用，在 Langfuse 中查看追踪：**

![Langfuse 中的第一条追踪](https://langfuse.com/images/docs/observability/first-trace-python.png)

查看 [Langfuse 中的这条追踪](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/b8789d62464dc7627016d9748a48ad0d?observation=5c7c133ec919ded7&timestamp=2025-12-03T14:56:19.285Z)。

- [完整的 Python SDK 文档](https://langfuse.com/docs/sdk/python/sdk-v3)

**JS/TS SDK**

使用 Langfuse JS/TS SDK 包装任意 LLM 或 Agent

**安装包**

安装 Langfuse 追踪 SDK、Langfuse OpenTelemetry 集成以及 OpenTelemetry Node SDK。

```sh
npm install @langfuse/tracing @langfuse/otel "@opentelemetry/sdk-node@>=0.202.0 <0.300.0"
```

**添加凭证**

把 Langfuse 凭证添加到环境变量，让追踪 SDK 知道应该把记录的数据发送到哪个 Langfuse 项目。

```bash filename=".env"
LANGFUSE_SECRET_KEY = "sk-lf-..."
LANGFUSE_PUBLIC_KEY = "pk-lf-..."
LANGFUSE_BASE_URL = "https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

**初始化 OpenTelemetry**

创建一个 `instrumentation.ts` 来注册 Langfuse span processor，让追踪能够到达 Langfuse。

```ts filename="instrumentation.ts" /LangfuseSpanProcessor/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

export const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

**为应用添加埋点**

埋点的意思是添加代码来记录应用中正在发生的事情，以便发送到 Langfuse。在这里，OpenTelemetry 充当收集这些记录的系统。

```ts filename="index.ts"
import { sdk } from "./instrumentation"; // Must be the first import
import { startActiveObservation, startObservation } from "@langfuse/tracing";

async function main() {
  // startActiveObservation creates a trace for this block of work.
  // Everything inside automatically becomes part of that trace.
  await startActiveObservation("user-request", async (span) => {
    span.update({
      input: { query: "What is the capital of France?" },
    });

    // This generation will automatically be a child of "user-request" because of the startObservation function.
    const generation = startObservation(
      "llm-call",
      {
        model: "gpt-4",
        input: [{ role: "user", content: "What is the capital of France?" }],
      },
      { asType: "generation" },
    );

    // ... your real LLM call would happen here ...

    generation
      .update({
        output: { content: "The capital of France is Paris." }, // update the output of the generation
      })
      .end(); // mark this nested observation as complete

    // Add final information about the overall request
    span.update({ output: "Successfully answered." });
  });
}

// Shutdown flushes events and is required for short-lived applications
main().finally(() => sdk.shutdown());
```

_[什么时候需要使用 `shutdown()`？](https://langfuse.com/docs/observability/data-model#background-processing)_

**运行应用**

```bash
npx tsx --env-file=.env index.ts
```

- [完整的 JS/TS SDK 文档](https://langfuse.com/docs/sdk/typescript/guide)
- [Notebook](https://langfuse.com/docs/sdk/typescript/example-notebook)

**OpenTelemetry (API)**

- [OpenTelemetry (OTEL) 指南](https://langfuse.com/integrations/native/opentelemetry)

从 OTEL SDK、collector 或直接使用 `curl`，把 OTLP span 发送到 Langfuse API：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_HOST="https://cloud.langfuse.com" # EU region

TRACE_ID=$(openssl rand -hex 16)
SPAN_ID=$(openssl rand -hex 8)
START=$(($(date +%s) * 1000000000))

curl -X POST "$LANGFUSE_HOST/api/public/otel/v1/traces" \
  -u "$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY" \
  -H "Content-Type: application/json" \
  -H "x-langfuse-ingestion-version: 4" \
  --data-binary @- <<JSON
{"resourceSpans": [{"scopeSpans": [{"spans": [{
  "traceId": "$TRACE_ID",
  "spanId": "$SPAN_ID",
  "name": "hello-langfuse",
  "startTimeUnixNano": "$START",
  "endTimeUnixNano": "$((START + 1000000))",
  "attributes": [
    {
      "key": "langfuse.observation.input",
      "value": {"stringValue": "Hello, Langfuse!"}
    },
    {
      "key": "langfuse.observation.output",
      "value": {"stringValue": "Hello from curl!"}
    }
  ]
}]}]}]}
JSON
```

把 `LANGFUSE_HOST` 指向你的[数据区域](https://langfuse.com/security/data-regions)或
自托管部署。参见 [OpenTelemetry 属性
映射](https://langfuse.com/integrations/native/opentelemetry#property-mapping)，添加模型、
用量、用户、会话以及其他 Langfuse 属性。

- [OTLP 端点参考](https://api.reference.langfuse.com/#tag/opentelemetry/POST/api/public/otel/v1/traces)

**更多集成**

浏览 Langfuse 支持的全部集成和框架。

- [OpenTelemetry (OTEL)](https://langfuse.com/integrations/native/opentelemetry)
- [Vercel AI SDK](https://langfuse.com/integrations/frameworks/vercel-ai-sdk)
- [Llamaindex](https://langfuse.com/integrations/frameworks/llamaindex)
- [CrewAI](https://langfuse.com/integrations/frameworks/crewai)
- [Ollama](https://langfuse.com/integrations/model-providers/ollama)
- [LiteLLM](https://langfuse.com/integrations/gateways/litellm)
- [AutoGen](https://langfuse.com/integrations/frameworks/autogen)
- [Google ADK](https://langfuse.com/integrations/frameworks/google-adk)
- [全部集成](https://langfuse.com/integrations)

### 在 Langfuse 中查看你的追踪

运行应用之后，打开 Langfuse 界面查看你刚创建的追踪。_[(Langfuse 中的 LangGraph 追踪示例)](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/7d5f970573b8214d1ca891251e42282c)_

_[视频：检查一条追踪](https://static.langfuse.com/docs-videos/trace-new-ui.mp4)：选中 generation 的 RAG 回答追踪详情。把鼠标悬停在 generation 头部的成本和 token 数值上，查看成本和用量明细，展开收起的对话历史，然后在树中选择检索 span 查看它返回的上下文。_

_[一条好的追踪长什么样？](https://langfuse.com/docs/observability/best-practices)_

### 设置 Topics（可选）

追踪开始流入之后，打开 [Topics](https://langfuse.com/docs/observability/features/topics)，把相似的追踪自动归入命名的聚类。你无需手动逐条查看追踪，就能了解用户都在问什么、交互进行得如何、你的应用在哪些地方吃力。你还可以探索其他的[后续步骤](#后续步骤)，但 Topics 通常是上手最容易、价值最高的地方。

![展示聚类追踪与追踪摘要的 Topics 矩形树图视图](https://langfuse.com/images/blog/introducing-topics/launch-thumbnail.jpg)

</Steps>

## 没有看到预期的结果？

- [我已经配置好 Langfuse，但在仪表盘中看不到任何追踪，如何解决？](https://langfuse.com/faq/all/missing-traces)
- [为什么追踪的输入和输出是空的？](https://langfuse.com/faq/all/empty-trace-input-and-output)
- [为什么我的 Langfuse 追踪里会出现 HTTP 请求或数据库查询？](https://langfuse.com/faq/all/unwanted-http-database-spans)

[再问一个问题](https://langfuse.com/docs/ask-ai)

如果你的追踪看起来过于复杂或难以承受，追踪的设置本身可能需要再看一眼。请对照我们的[最佳实践指南](https://langfuse.com/docs/observability/best-practices)。

## 后续步骤

现在第一条追踪已经进入 Langfuse，可以通过阅读 [Langfuse Academy 中关于监控的章节](https://langfuse.com/academy/monitoring)来学会读懂你的追踪。

或者，如果你已经清楚自己要找什么，下面是最常用的功能：

- [把追踪归入会话，用于多轮应用](https://langfuse.com/docs/observability/features/sessions)
- [把追踪归属到具体用户](https://langfuse.com/docs/observability/features/users)
- [为追踪添加属性，以便之后筛选](https://langfuse.com/docs/observability/features/tags)
- [跟踪模型用量和成本](https://langfuse.com/docs/observability/features/token-and-cost-tracking)
- [用评分监控应用质量](https://langfuse.com/docs/evaluation/scores/overview)
- [通过告警在指标越过阈值时收到通知](https://langfuse.com/docs/observability/features/alerts)
- [在自定义仪表盘中分析成本、延迟、量和质量](https://langfuse.com/docs/metrics/features/custom-dashboards)

在侧边栏的[功能](#sidebar-folder-docs-observability-features)下可以找到具体主题的指南。
