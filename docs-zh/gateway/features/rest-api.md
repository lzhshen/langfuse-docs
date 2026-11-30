---
title: REST API
seoTitle: "Langfuse AI Gateway REST API：模型、Responses、Chat Completions、Messages（beta）"
description: Langfuse AI Gateway 的基础 URL、认证与端点，包括 models 端点以及 OpenAI Responses、OpenAI Chat Completions 与 Anthropic Messages API。
---

# REST API

**Beta。** Langfuse AI Gateway 处于公开 beta 阶段，仍可能变化。

你可以直接通过 HTTP 调用网关，例如从没有 SDK 的语言或脚本中调用。请求体和响应体沿用模型提供商自己的格式，所以参数与字段请参见[端点](#端点)表中链接的提供商 API 参考。本页讲解网关特有的内容：基础 URL、认证与端点。

## 基础 URL

| 路由      | 基础 URL                                          |
| --------- | ------------------------------------------------- |
| OpenAI    | `https://gateway.cloud.langfuse.com/openai/v1`    |
| Anthropic | `https://gateway.cloud.langfuse.com/anthropic/v1` |

这些是 EU 的 URL。其他区域请把主机替换为你的[网关主机](#网关主机)。

### 网关主机

| 区域  | 网关主机                                   |
| ----- | ------------------------------------------ |
| EU    | `https://gateway.cloud.langfuse.com`       |
| US    | `https://gateway.us.cloud.langfuse.com`    |
| JP    | `https://gateway.jp.cloud.langfuse.com`    |
| HIPAA | `https://gateway.hipaa.cloud.langfuse.com` |

网关密钥只能在其所属区域的主机上使用。在自托管 Langfuse 上，请使用你的部署所配置的网关 URL（`LANGFUSE_AI_GATEWAY_PUBLIC_URL`，参见[自托管 AI Gateway](https://langfuse.com/self-hosting/configuration/ai-gateway)）。

## 认证

每个端点都需要一个[网关 API 密钥](https://langfuse.com/docs/gateway/features/api-keys)：

- **OpenAI 路由：** `Authorization: Bearer <gateway key>`
- **Anthropic 路由：** `x-api-key: <gateway key>`，或一个 Bearer token。如果两者都发送，它们的值必须相同。

## 端点

| 端点                                       | 提供商参考                                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `GET /openai/v1/models`                    | [列出模型](https://developers.openai.com/api/reference/resources/models/methods/list)                              |
| `GET /anthropic/v1/models`                 | [列出模型](https://platform.claude.com/docs/en/api/models/list)                                                    |
| `POST /openai/v1/responses`                | [创建响应](https://developers.openai.com/api/reference/resources/responses/methods/create)                         |
| `POST /openai/v1/responses/compact`        | [压缩响应](https://developers.openai.com/api/reference/resources/responses/methods/compact)                        |
| `POST /openai/v1/chat/completions`         | [创建对话补全](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create) |
| `POST /openai/v1/decisions`                | [创建决策](https://developers.openai.com/api/reference/resources/decisions/methods/create)                         |
| `POST /openai/v1/embeddings`               | [创建嵌入](https://developers.openai.com/api/reference/resources/embeddings/methods/create)                        |
| `POST /anthropic/v1/messages`              | [创建消息](https://platform.claude.com/docs/en/api/messages/create)                                                |
| `POST /anthropic/v1/messages/count_tokens` | [统计 token 数](https://platform.claude.com/docs/en/api/messages/count_tokens)                                     |

models 端点返回你的密钥可以调用的模型，其 ID 形如 `<connection>:<model>`（参见[模型 ID](https://langfuse.com/docs/gateway/features/models#model-ids)）。网关不在不同格式之间做转换，所以每个端点都需要一个支持其 API 格式的提供商连接。

其他路径返回 `404`，包括 websockets 和 realtime API。请求体必须
未压缩：`Content-Encoding` 不是 `identity` 时，请求会以 `415`
失败。

## 流式用量

对于流式的 Chat Completions 请求，网关会设置 `stream_options.include_usage`，让每次调用都带上 token 用量与成本。

你的客户端会收到一个最终 chunk，其中 `choices` 数组为**空**，并带有
一个 `usage` 对象，位置就在 `data: [DONE]` 之前。对每个 chunk 都读取
`chunk.choices[0]` 的代码需要加一层防护。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
