---
title: 概述
seoTitle: "Python 与 JS/TS 可观测性 SDK"
description: 为 Python 和 JavaScript/TypeScript 提供的全类型 SDK，涵盖统一的设置、埋点与进阶指引。
category: SDKs
---

# Langfuse SDKs

Langfuse 提供两个 SDK：

- **Python SDK v5** <a href="https://github.com/langfuse/langfuse-python"><img className="inline" alt="GitHub 仓库 langfuse/langfuse-python" src="https://img.shields.io/badge/repo-langfuse--python-blue?style=flat-square&logo=GitHub" /></a> <a href="https://pypi.org/project/langfuse/"><img className="inline" src="https://img.shields.io/pypi/v/langfuse?style=flat-square&label=pypi+langfuse" alt="PyPi langfuse" /></a>
- **JS/TS SDK v6** <a href="https://github.com/langfuse/langfuse-js"><img className="inline" alt="GitHub 仓库 langfuse/langfuse-js" src="https://img.shields.io/badge/repo-langfuse--js-blue?style=flat-square&logo=GitHub" /></a> <a href="https://www.npmjs.com/package/@langfuse/tracing"><img className="inline" src="https://img.shields.io/npm/v/@langfuse/tracing?style=flat-square&label=npm+@langfuse/tracing" alt="NPM @langfuse/tracing" /></a>
- [**其他语言**](#其他语言) 通过 OpenTelemetry

要从旧的大版本升级 SDK？请参考[升级路径](https://langfuse.com/docs/observability/sdk/upgrade-path)（[Python v4 → v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5)、[JS/TS v5 → v6](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6)、[Python v3 → v4](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v3-to-v4)、[JS/TS v4 → v5](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v4-to-v5)）。

Langfuse SDK 是创建[自定义观测与追踪](https://langfuse.com/docs/observability/sdk/instrumentation#custom-instrumentation)，以及使用 Langfuse [提示词管理](https://langfuse.com/docs/prompt-management/overview)和[评估](https://langfuse.com/docs/evaluation/overview)功能的推荐方式。两个 SDK 使用同一份代码即可对接 [Langfuse Cloud](https://langfuse.com/cloud)（由 Langfuse 托管，提供免费套餐，无需自建基础设施）和[自托管 Langfuse](https://langfuse.com/self-hosting)，区别只在于凭证和 base URL。Python SDK v5 和 JS/TS SDK v6 需要 Langfuse v4；如果你自托管 Langfuse v3，请使用 Python SDK v4 或 JS/TS SDK v5（见[兼容性](https://langfuse.com/docs/compatibility)）。

**不使用 Langfuse SDK？** 可以通过
[OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) 直接发送追踪，也可以借助
[自动埋点
库](https://langfuse.com/integrations/native/opentelemetry#instrumentation-libraries)发送。在
Langfuse Cloud 上，`POST /api/public/ingestion` 将于 2026 年 11 月 16 日起不再接受评分以外的
任何内容。请参考[迁移
指南](https://langfuse.com/integrations/native/opentelemetry/migration-to-v4)，把自定义
集成迁移到 v4。

**主要优势**

- 基于 [OpenTelemetry](https://opentelemetry.io/)，因此你的 LLM 技术栈可以使用任意基于 OTEL 的埋点库。
- 完全[异步请求](https://langfuse.com/docs/observability/data-model#background-processing)，Langfuse 几乎不增加延迟。
- 可与 Langfuse [原生集成](https://langfuse.com/integrations) 互操作。
- 通过同步时间戳准确追踪延迟。
- ID 可供下游使用。
- 嵌套观测时开发体验良好。
- 不会破坏你的应用：SDK 错误会被捕获并记录日志。

本节介绍 Langfuse SDK 中与追踪相关的功能。要使用 Langfuse SDK 的[提示词管理](https://langfuse.com/docs/prompt-management/overview)和[评估](https://langfuse.com/docs/evaluation/overview)功能，请查阅各自文档。

<Details>
<Summary>自托管 Langfuse 的要求</Summary>

| SDK                 | 自托管服务器最低版本                                                  | 备注                                                   |
| ------------------- | --------------------------------------------------------------------- | ------------------------------------------------------ |
| Python SDK v3 与 v4 | [≥ 3.63.0](https://github.com/langfuse/langfuse/releases/tag/v3.63.0) | Observations API v2 与 Metrics API v2 需要 Langfuse v4 |
| JS/TS SDK v4 与 v5  | [≥ 3.63.0](https://github.com/langfuse/langfuse/releases/tag/v3.63.0) | Observations API v2 与 Metrics API v2 需要 Langfuse v4 |
| Python SDK v5       | ≥ v4.59.0                                                             | 仅使用 v4 Public API                                   |
| JS/TS SDK v6        | ≥ v4.59.0                                                             | 仅使用 v4 Public API                                   |

Langfuse Cloud v4 已满足这些最低版本要求。各服务器版本的完整情况见[自托管兼容性矩阵](https://langfuse.com/self-hosting/upgrade/versioning#sdk-server)，Langfuse Cloud 见[版本与兼容性](https://langfuse.com/docs/compatibility)。

</Details>

<Details>
<Summary>旧版文档</Summary>

本文档面向 Langfuse SDK 的最新版本。

- [旧版 Python SDK v3 文档](https://python-sdk-v3.docs-snapshot.langfuse.com/docs/observability/sdk/overview/)
- [旧版 TypeScript SDK v4 文档](https://js-sdk-v4-docs-snapshot.langfuse.com/docs/observability/sdk/overview/)

</Details>

## 快速开始

按照快速开始指南，把第一个追踪送入 Langfuse。更多细节见[设置](#设置)一节。

**Python SDK**

**1. 安装软件包：**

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

SDK 读取的是环境变量，而不是文件本身，所以先用 `set -a; . ./.env; set +a` 把文件加载到 shell 中。

**3. 为应用添加埋点：**

埋点（instrumentation）指添加代码来记录应用中发生的事情，以便发送到 Langfuse。使用 Python SDK 为代码添加埋点有三种主要方式。

本示例使用[上下文管理器](https://langfuse.com/docs/observability/sdk/instrumentation#context-manager)。你也可以使用[装饰器](https://langfuse.com/docs/observability/sdk/instrumentation#observe-wrapper)，或创建[手动观测](https://langfuse.com/docs/observability/sdk/instrumentation#manual-observations)。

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

_[什么时候需要调用 `langfuse.flush()`？](https://langfuse.com/docs/observability/data-model#background-processing)_

**4. 运行应用，在 Langfuse 中查看追踪：**

![Langfuse 中的第一个追踪](https://langfuse.com/images/docs/observability/first-trace-python.png)

在 Langfuse 中查看[该追踪](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/b8789d62464dc7627016d9748a48ad0d?observation=5c7c133ec919ded7&timestamp=2025-12-03T14:56:19.285Z)。

**JS/TS SDK**

**1. 安装软件包：**

```bash
npm install @langfuse/tracing @langfuse/otel "@opentelemetry/sdk-node@>=0.202.0 <0.300.0"
```

该版本范围与 Langfuse SDK 的 peer dependencies 所支持的 OpenTelemetry 版本一致。

**2. 设置环境变量：**

```bash filename=".env"
LANGFUSE_SECRET_KEY = "sk-lf-..."
LANGFUSE_PUBLIC_KEY = "pk-lf-..."
LANGFUSE_BASE_URL = "https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

**3. 初始化 OpenTelemetry：**

创建 `instrumentation.ts`，注册 Langfuse span processor，让追踪能够到达 Langfuse。

```ts filename="instrumentation.ts" /LangfuseSpanProcessor/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

export const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

在应用入口文件的顶部导入该文件（例如 `index.ts`）。

**4. 为应用添加埋点：**

埋点（instrumentation）指添加代码来记录应用中发生的事情，以便发送到 Langfuse。使用 TypeScript SDK 为代码添加埋点有三种主要方式。

本示例使用[上下文管理器](https://langfuse.com/docs/observability/sdk/instrumentation#context-manager)。你也可以使用[装饰器](https://langfuse.com/docs/observability/sdk/instrumentation#observe-wrapper)，或创建[手动观测](https://langfuse.com/docs/observability/sdk/instrumentation#manual-observations)。

```ts filename="index.ts" /startActiveObservation/
import { sdk } from "./instrumentation";
import { startActiveObservation } from "@langfuse/tracing";

async function main() {
  await startActiveObservation("my-first-trace", async (span) => {
    span.update({
      input: "Hello, Langfuse!",
      output: "This is my first trace!",
    });
  });
}

// Shutdown flushes events and is required for short-lived applications
main().finally(() => sdk.shutdown());
```

_[什么时候需要使用 `shutdown()`？](https://langfuse.com/docs/observability/data-model#background-processing)_

**5. 运行应用，在 Langfuse 中查看追踪：**

```bash
npx tsx index.ts
```

![Langfuse 中的第一个追踪](https://langfuse.com/images/docs/observability/first-trace.png)

在 Langfuse 中查看[该追踪](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/ef10df7b3f9e4a8adc834c18934bace0?timestamp=2025-12-03T14%3A44%3A10.907Z&observation=c71b480595bbe18c)。

## 设置

本节详细介绍 Langfuse SDK 的设置。要创建第一个追踪，请参考[快速开始](#快速开始)指南。

<Steps>

### 安装 SDK

**Python SDK**

使用 pip 安装 [Langfuse Python SDK](https://pypi.org/project/langfuse/)。

```bash
pip install langfuse
```

**JS/TS SDK**

Langfuse JS/TS SDK 采用模块化设计。安装完整的追踪方案所需的软件包：

```bash
npm install @langfuse/tracing @langfuse/otel "@opentelemetry/sdk-node@>=0.202.0 <0.300.0"
```

以下是 TypeScript SDK 可用软件包的概述：

| 软件包                                                                         | 说明                                                         | 运行环境     |
| :----------------------------------------------------------------------------- | :----------------------------------------------------------- | :----------- |
| [**`@langfuse/core`**](https://www.npmjs.com/package/@langfuse/core)           | 各软件包共享的核心工具、类型与日志器。                       | 通用 JS      |
| [**`@langfuse/client`**](https://www.npmjs.com/package/@langfuse/client)       | 用于提示词、数据集和评分等功能的客户端。                     | 通用 JS      |
| [**`@langfuse/browser`**](https://www.npmjs.com/package/@langfuse/browser)     | 浏览器安全的客户端，用公钥上报评分。                         | 浏览器       |
| [**`@langfuse/tracing`**](https://www.npmjs.com/package/@langfuse/tracing)     | 基于 OpenTelemetry 的核心追踪函数（`startObservation` 等）。 | 通用 JS      |
| [**`@langfuse/otel`**](https://www.npmjs.com/package/@langfuse/otel)           | 用于把追踪导出到 Langfuse 的 `LangfuseSpanProcessor`。       | Node.js ≥ 22 |
| [**`@langfuse/openai`**](https://www.npmjs.com/package/@langfuse/openai)       | OpenAI SDK 的自动追踪集成。                                  | 通用 JS      |
| [**`@langfuse/langchain`**](https://www.npmjs.com/package/@langfuse/langchain) | 用于追踪 LangChain 应用的 CallbackHandler。                  | 通用 JS      |

### 配置凭证

要向 Langfuse 认证，请把 Langfuse 凭证配置为环境变量。注册免费的 [Langfuse Cloud](https://langfuse.com/cloud) 账号或[自托管 Langfuse](https://langfuse.com/self-hosting)，即可获取凭证。

如果你自托管 Langfuse，或使用默认区域（EU，https://cloud.langfuse.com）以外的[数据区域](https://langfuse.com/security/data-regions)，请务必配置 base URL 参数或 `LANGFUSE_BASE_URL` 环境变量。

你也可以[直接把凭证传给构造函数](#客户端设置)。

```bash filename=".env"
LANGFUSE_SECRET_KEY = "sk-lf-..."
LANGFUSE_PUBLIC_KEY = "pk-lf-..."
LANGFUSE_BASE_URL = "https://cloud.langfuse.com" # 🇪🇺 EU region
# Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
```

### 初始化 OpenTelemetry（仅 JS/TS）

**Python SDK**

Python SDK 在[初始化客户端](#客户端设置)时自动完成 OpenTelemetry 设置。

默认情况下，SDK 导出 Langfuse 与 GenAI/LLM 的 span。要自定义导出范围，使用 `should_export_span`。

**JS/TS SDK**

JS/TS SDK 的追踪构建在 OpenTelemetry 之上，因此你需要设置 OpenTelemetry SDK。[`LangfuseSpanProcessor`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_otel.LangfuseSpanProcessor.html) 是把追踪发送到 Langfuse 的关键组件。

```ts filename="instrumentation.ts" /LangfuseSpanProcessor/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

const sdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});

sdk.start();
```

默认情况下，该 processor 导出 Langfuse 与 GenAI/LLM 的 span。要自定义导出范围，使用 `shouldExportSpan`。

关于配置 [`LangfuseSpanProcessor`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_otel.LangfuseSpanProcessor.html) 的更多选项，例如掩码、过滤等，见[高级功能](https://langfuse.com/docs/observability/sdk/advanced-features#filtering-by-instrumentation-scope)。

详见 [OpenTelemetry JS 入门指南](https://opentelemetry.io/docs/languages/js/getting-started/nodejs/)。

**Next.js 用户：**

如果你使用 Next.js，你可以注册 `LangfuseSpanProcessor`：借助 `registerOTel`（来自 `@vercel/otel`），前提是 `@vercel/otel` 版本为 v2 或更高。[更早的版本不支持 OpenTelemetry JS SDK v2](https://github.com/vercel/otel/issues/154)，而 `@langfuse/tracing` 和 `@langfuse/otel` 软件包正是基于它；该问题在 `@vercel/otel` v2 中已解决。上文介绍的 `NodeSDK` 设置方式同样可用，且没有版本要求。

[这里有一个在 Vercel 上使用 NextJS 搭配 Vercel AI SDK 的完整示例](https://langfuse.com/docs/observability/sdk/typescript/instrumentation#native-instrumentation)。

### 客户端设置

**Python SDK**

用 [`get_client()`](https://python.reference.langfuse.com/langfuse#get_client) 初始化 Langfuse 客户端，以便与 Langfuse 交互。它会自动使用你上文设置的环境变量。

```python filename="Initialize client"
from langfuse import get_client

langfuse = get_client()

# Verify connection
if langfuse.auth_check():
    print("Langfuse client is authenticated and ready!")
else:
    print("Authentication failed. Please check your credentials and host.")
```

Langfuse 客户端是单例。你可以在应用中的任何位置通过 [`get_client()`](https://python.reference.langfuse.com/langfuse#get_client) 函数访问它。

<Details>
<Summary>替代方案：通过构造函数配置</Summary>

你也可以选择用 [`Langfuse()`](https://python.reference.langfuse.com/langfuse#Langfuse) 初始化客户端，传入配置项（见下文）。否则，调用 [`get_client()`](https://python.reference.langfuse.com/langfuse#get_client) 时，客户端会根据环境变量自动创建。

如果你创建多个 `Langfuse` 实例并用相同的 `public_key`，会复用单例实例，新传入的参数被忽略。

```python filename="Initialize client"
from langfuse import Langfuse

langfuse = Langfuse(
  public_key="your-public-key",
  secret_key="your-secret-key",
  base_url="https://cloud.langfuse.com", # 🇪🇺 EU region
  # Other Langfuse data regions include 🇺🇸 US: https://us.cloud.langfuse.com, 🇯🇵 Japan: https://jp.cloud.langfuse.com and ⚕️ HIPAA: https://hipaa.cloud.langfuse.com
)
```

所有主要配置项见 [Python SDK 参考](https://python.reference.langfuse.com/langfuse#Langfuse)。

</Details>

**JS/TS SDK**

初始化 [`LangfuseClient`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_client.LangfuseClient.html) 以便与 Langfuse 交互。客户端会自动使用你上文设置的环境变量。

```ts filename="client.ts"
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
```

<Details>
<Summary>替代方案：通过构造函数配置</Summary>

你也可以把 Langfuse 凭证直接传给构造函数：

```ts filename="client.ts"
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient({
  publicKey: "your-public-key",
  secretKey: "your-secret-key",
  baseUrl: "https://cloud.langfuse.com", // or your self-hosted instance
});
```

</Details>

### 使用 SDK

SDK 设置完成后，你可以：

- [为应用添加埋点](https://langfuse.com/docs/observability/sdk/instrumentation#custom-observations)
- 使用 [Langfuse 提示词管理](https://langfuse.com/docs/prompt-management/get-started)
- 运行[实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)并创建[评分](https://langfuse.com/docs/evaluation/evaluation-methods/custom-scores)
- [查询数据](https://langfuse.com/docs/api-and-data-platform/features/query-via-sdk)

</Steps>

## OpenTelemetry 基础

Langfuse SDK 构建在 [OpenTelemetry](https://opentelemetry.io/) 之上。这带来：

- **标准化**，与更广泛的可观测性生态和工具保持一致。
- **健壮的上下文传播**，嵌套的[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions) 始终彼此关联，即使在异步负载下也是如此。
- **属性传播**，让 `userId`、`sessionId`、`metadata`、`version` 和 `tags` 在各观测之间保持一致。
- **生态互操作**，第三方埋点会自动出现在 Langfuse 追踪中。

下图展示 Langfuse 如何映射到 OpenTelemetry 的原生概念：

```mermaid
graph TD
    subgraph OTEL_Core_Concepts ["OpenTelemetry"]
        direction LR
        OTEL_Trace["OTel Trace"]
        Root_OTEL_Span["Root OTel Span"]
        Child_OTEL_Span["Child OTel Span"]

        OTEL_Trace -- is defined by --> Root_OTEL_Span
        Root_OTEL_Span -- Hierarchy via <br/> Context Propagation --> Child_OTEL_Span
    end

    subgraph Langfuse_Mapping ["Langfuse"]
        direction LR
        LF_Trace["Langfuse Trace"]
        LF_Observation["Langfuse Observation <br/> (typed as either Span, Generation or Event)"]

        LF_Trace -- Collects one or more --> LF_Observation
    end

    OTEL_Trace -.->|shares ID with | LF_Trace

    Root_OTEL_Span -.->|Mapped to| LF_Observation
    Child_OTEL_Span -.->|Mapped to| LF_Observation

    Root_OTEL_Span -.->|sets default input and output | LF_Trace
    Root_OTEL_Span -.->|can hold trace attributes| LF_Trace
    Child_OTEL_Span -.->|can hold trace attributes| LF_Trace

    classDef otel fill:#D6EAF8,stroke:#3498DB,stroke-width:2px,color:#000;
    classDef langfuse fill:#D5F5E3,stroke:#2ECC71,stroke-width:2px,color:#000;
    class OTEL_Trace,Root_OTEL_Span,Child_OTEL_Span otel;
    class LF_Trace,LF_Observation langfuse;
```

- [**OTel Trace**](https://opentelemetry.io/docs/concepts/observability-primer/#distributed-traces)：OTel trace 表示一个请求或事务在流经你的应用及其服务时的完整生命周期。一个追踪通常是一系列操作，例如 LLM 生成响应，然后进行解析。序列中创建的第一个（根）span 定义该 OTel trace。OTel trace 没有开始和结束时间，它们由根 span 定义。
- [**OTel Span**](https://opentelemetry.io/docs/concepts/observability-primer/#spans)：span 表示追踪中的一个工作单元或操作。span 有开始和结束时间、名称，并且可以有属性（键值对的元数据）。span 可以嵌套形成层级，展示操作之间的父子关系。
- [**Langfuse Trace**](https://langfuse.com/docs/observability/data-model#observations-and-traces)：Langfuse 追踪是共享同一个 `trace_id` 的观测集合，再加上 `session_id`、`user_id` 等共享属性。它与 OTel trace 共享同一个 ID。追踪属性通过特定的 OTel span 属性设置，并可通过 `propagate_attributes()` 传播到所有子观测（见下文的属性传播）。整体输入和输出应放在根观测上；追踪级别的 input/output 在 Langfuse v4 中已弃用。
- [**Langfuse Observation**](https://langfuse.com/docs/observability/data-model#observations-and-traces)：在 Langfuse 术语中，「观测」是 OTel span 在 Langfuse 中的专属表示。它可以是通用 span（Langfuse-span）、专门的 generation（Langfuse-generation）、时间点事件（Langfuse-event），或[其他观测类型](https://langfuse.com/docs/observability/features/observation-types)。
  - **Langfuse Span**：Langfuse-span 是 Langfuse 中的通用 OTel span，为非 LLM 操作设计。
  - **Langfuse Generation**：Langfuse-generation 是 Langfuse 中一种专门的 OTel span，专为大语言模型（LLM）调用设计。它包含额外字段，例如 `model`、`model_parameters`、`usage_details`（token）和 `cost_details`。
  - **Langfuse Event**：Langfuse-event 记录时间点动作。
  - [**其他观测类型**](https://langfuse.com/docs/observability/features/observation-types)：Langfuse 还支持其他观测类型，例如工具调用、RAG 检索步骤等。
- **上下文传播**：OpenTelemetry 自动处理当前追踪和 span 上下文的传播。这意味着当你调用另一个函数时（无论它是否也被 Langfuse 追踪、来自 OTel 埋点库，还是手动创建的 span），新 span 会自动成为当前活动 span 的子节点，形成正确的追踪层级。
- [**属性传播**](https://langfuse.com/docs/observability/sdk/instrumentation#add-attributes)：某些追踪属性（`user_id`、`session_id`、`metadata`、`version`、`tags`，以及 Python SDK 中请求级的 `environment`）可以通过 `propagate_attributes()` 自动传播到所有子观测。这样可以确保追踪内所有观测的属性覆盖一致。细节见[埋点文档](https://langfuse.com/docs/observability/sdk/python/instrumentation#propagating-trace-attributes)。

Langfuse SDK 为 OTel span 提供封装（[`LangfuseSpan`](https://python.reference.langfuse.com/langfuse#LangfuseSpan)、[`LangfuseGeneration`](https://python.reference.langfuse.com/langfuse#LangfuseGeneration)），提供便捷方法来使用评分、媒体处理等 Langfuse 专属功能，同时在底层仍然是原生 OTel span。在根观测上使用 [`.update()`](https://python.reference.langfuse.com/langfuse#LangfuseEvent.update) 记录整体的[输入和输出](https://langfuse.com/faq/all/empty-trace-input-and-output)，使用 [`propagate_attributes()`](https://python.reference.langfuse.com/langfuse#propagate_attributes) 把 `user_id`、`session_id` 等追踪属性应用到所有子观测。

## 了解更多

- [为应用添加埋点](https://langfuse.com/docs/observability/sdk/instrumentation)
- [高级功能](https://langfuse.com/docs/observability/sdk/advanced-features)
- [升级路径](https://langfuse.com/docs/observability/sdk/upgrade-path)
- [故障排查与 FAQ](https://langfuse.com/docs/observability/sdk/troubleshooting-and-faq)
- [Python API 参考](https://python.reference.langfuse.com)
- [JS/TS API 参考](https://js.reference.langfuse.com/)

## 浏览器与前端应用

追踪 SDK 面向服务端代码：它们用 secret key 认证，而该密钥绝不能出现在浏览器或移动应用中。请为调用 LLM 提供商的后端添加埋点，并在前端界面需要引用时，把生成的追踪 ID 传给前端。

在前端一侧，使用 [`@langfuse/browser`](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk#browser-score-ingestion) 把[用户反馈](https://langfuse.com/docs/observability/features/user-feedback)等客户端评分附加到该追踪上。它只需要 public key，直接把评分发送到数据摄取 API，不会创建追踪或观测。要追踪源自浏览器的 LLM 调用，请把它们经由你的后端或你控制的代理转发，并在那里追踪。

## 其他语言

Langfuse 维护 Python 和 JavaScript/TypeScript 的 SDK。对于其他语言，你可以使用我们的 [OpenTelemetry 接口](https://langfuse.com/integrations/native/opentelemetry) 为应用添加埋点，并使用[公开 API](https://langfuse.com/docs/api-and-data-platform/features/public-api) 来使用 Langfuse 的提示词管理、评估和查询功能。

### 埋点

要为应用添加埋点，你可以把 OpenTelemetry span 发送到 [Langfuse OTel 接口](https://langfuse.com/integrations/native/opentelemetry)。为此，你可以使用以下 OpenTelemetry SDK：

- [JetBrains Tracy for Kotlin/Java](https://github.com/JetBrains/tracy)
- [OpenTelemetry Java](https://opentelemetry.io/docs/languages/java/)
- [OpenTelemetry .NET](https://opentelemetry.io/docs/languages/net/)
- [OpenTelemetry Go](https://opentelemetry.io/docs/languages/go/)
- [OpenTelemetry C++](https://opentelemetry.io/docs/languages/cpp/)
- [OpenTelemetry Erlang/Elixir](https://opentelemetry.io/docs/languages/erlang/)
- [OpenTelemetry Ruby](https://opentelemetry.io/docs/languages/ruby/)
- [OpenTelemetry PHP](https://opentelemetry.io/docs/languages/php/)
- [OpenTelemetry Rust](https://opentelemetry.io/docs/languages/rust/)
- [OpenTelemetry Swift](https://opentelemetry.io/docs/languages/swift/)

### 提示词管理、评估与查询：

要使用 Langfuse 的其他功能，你可以通过[公开 API](https://langfuse.com/docs/api-and-data-platform/features/public-api) 从任何运行时集成 Langfuse。我们还维护一份[社区维护的 SDK 列表](https://github.com/langfuse/langfuse-examples?tab=readme-ov-file#community-maintained-sdks)。
