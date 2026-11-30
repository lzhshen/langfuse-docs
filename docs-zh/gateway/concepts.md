---
title: 概念
seoTitle: "Langfuse AI Gateway 如何工作（beta）"
description: Langfuse AI Gateway 如何路由模型调用、涉及哪些密钥与连接、请求如何到达模型，以及每次调用如何变成一条 Langfuse 追踪。
---

# 核心概念

**Beta。** Langfuse AI Gateway 处于公开测试版，仍可能发生变化。

本页说明网关如何工作：一个请求会经历什么、涉及哪些密钥与设置、一次模型调用如何变成一条追踪。要开始使用，管理员请见[设置网关](https://langfuse.com/docs/gateway/get-started/admin-setup)，开发者请见[发送第一个请求](https://langfuse.com/docs/gateway/get-started/first-request)。

## 组件、架构与请求流程

网关位于用户的 AI 请求与模型提供商之间，起中间层作用。用户向 AI Gateway 完成认证，并传递请求内容。AI Gateway 把请求路由到正确的模型提供商，执行 API 调用，再把结果返回给用户。

图：AI Gateway 架构。

1. 编码 agent 或 AI 应用用网关密钥完成认证，把模型名与 URL 连同请求体一起发送给运行在 Langfuse 中的 AI Gateway。
2. AI Gateway 用网关密钥验证用户，并把模型名与 URL 映射为一条有效的模型提供商请求。
3. AI Gateway 把 API 请求发送给外部模型提供商（OpenAI、Anthropic），并把响应返回给客户端。
4. Langfuse 追踪以不同的追踪选项捕获请求数据。

在 Langfuse Cloud 上，Langfuse 在 EU、US、JP 和 HIPAA 区域运行网关，每个区域都有自己的[网关主机](https://langfuse.com/docs/gateway/features/rest-api#gateway-hosts)。网关追踪存储在你所在组织的 Langfuse 区域。请求会转发给你的模型提供商，并按你与他们签订的协议处理。

在自托管 Langfuse 上，网关是独立服务，部署在你的实例旁边。参见[自托管 AI Gateway](https://langfuse.com/self-hosting/configuration/ai-gateway)。

### 密钥与连接

网关使用三类密钥。客户端持有用户密钥或服务账号密钥，只有网关持有提供商 API 密钥：

| 密钥类型                                                                                              | 来源                                 | 范围                                     | 提供者        |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------- | ------------- |
| [提供商 API 密钥](https://langfuse.com/docs/gateway/get-started/admin-setup#add-provider-connections) | 模型提供商，例如 OpenAI 或 Anthropic | 仅由网关持有。客户端永远看不到它。       | 所有者/管理员 |
| [用户密钥](https://langfuse.com/docs/gateway/features/api-keys#key-types)                             | AI Gateway                           | 限定到一个用户。用户离开组织后即失效。   | 用户          |
| [服务账号密钥](https://langfuse.com/docs/gateway/features/api-keys#key-types)                         | AI Gateway                           | 限定给 CI 或共享服务。不与个人用户关联。 | 所有者/管理员 |

因为客户端只持有网关密钥，你可以轮换提供商密钥而不改动任何客户端，也可以撤销某个人的访问权限而不影响其他人。

网关用你自己的提供商 API 密钥调用提供商，因此提供商会把模型用量计费到你的提供商账户。Langfuse 把每条已记录的 generation 计为一个[计费单元](https://langfuse.com/docs/administration/billable-units)。

### 模型与密钥路由

一个组织可以添加多个提供商连接，同一提供商也可以有多个连接。

**URL 路径决定网关期望哪种 API 格式。** 请求与直接发往提供商的请求完全一样，只有基础 URL 和密钥不同：

- `/openai/v1/responses` 使用 OpenAI Responses API。
- `/openai/v1/chat/completions` 使用 OpenAI Chat Completions API。
- `/openai/v1/decisions` 使用 OpenAI Decisions API。
- `/openai/v1/embeddings` 使用 OpenAI Embeddings API。
- `/anthropic/v1/messages` 使用 Anthropic Messages API。

  网关不会把一种 API 格式转换成另一种，所以使用 OpenAI API 的客户端只能调用支持该格式的提供商的模型，参见[支持的提供商](https://langfuse.com/docs/gateway/features/models#supported-providers)。

**模型 ID 决定使用哪个连接。** 每个模型 ID 都以连接名开头，形式为 `<connection>:<model>`。例如 `openai-prod:<model>` 调用 `<model>`，使用的是名为 `openai-prod` 的连接。

有些编码 agent 发送不带前缀的提供商模型名，这对
OpenAI 和 Anthropic 模型同样有效。参见[模型
ID](https://langfuse.com/docs/gateway/features/models#model-ids)。

默认情况下，一个连接允许提供商提供的所有模型。管理员可以
按连接关闭某些模型，参见[模型与
提供商](https://langfuse.com/docs/gateway/features/models)。

## 追踪

你可以按几种不同档位开启 LLM 调用的追踪（详见[追踪](https://langfuse.com/docs/gateway/features/tracing)）：

| 模式               | 记录内容                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `FULL`             | `USAGE` 记录的全部内容，加上完整输入（系统提示词、工具定义、消息、工具调用与结果）以及流式输出（文本、推理或思考，以及带解析参数的工具调用） |
| `USAGE`（默认）    | 模型、token 用量、成本与延迟，不含输入和输出                                                                                                 |
| `NONE`（仅自托管） | 不记录任何内容。网关只路由请求。                                                                                                             |

响应返回后，网关会异步地把这次调用记录为 Langfuse 中的一条 generation。更多内容参见 [Langfuse 如何捕获数据](https://langfuse.com/docs/observability/data-model#how-langfuse-captures-data)。

### LLM 调用周围的追踪上下文

网关只能看到模型调用，看不到你的应用在调用前后做了什么，例如检索或工具执行。要追踪这些步骤，请用 [Langfuse SDK](https://langfuse.com/docs/observability/sdk/overview) 为你的应用埋点。想同时用上两者，就随请求发送当前 span 的 `traceparent` 头，网关会把它的 generation 记录在你的追踪里。参见[追踪上下文与 baggage](https://langfuse.com/docs/gateway/features/tracing#trace-context)。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
