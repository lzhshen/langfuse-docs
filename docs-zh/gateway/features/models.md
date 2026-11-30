---
title: 模型与提供商
seoTitle: "Langfuse AI Gateway 的模型与提供商（beta）"
description: 查看 Langfuse AI Gateway 可以调用哪些模型、如何按提供商连接启用或停用模型，以及为客户端选择正确的模型 ID。
---

# 模型与提供商

**Beta。** Langfuse AI Gateway 处于公开 beta 阶段，仍可能变化。

作为管理员，你可以管理允许使用哪些模型。本页说明模型列表从哪来、管理员如何选择模型，以及应当发送哪个模型 ID。

![AI Gateway 的 Connections & Models 页面，Models 标签下是可搜索的模型列表，已按一个连接筛选，还有 API 格式筛选和每个模型的 Enabled 开关](https://langfuse.com/images/docs/ai-gateway/models-manage.png)

## 支持的提供商

| 提供商                                                      | API 格式                                                                                                                            |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [OpenAI](https://openai.com)                                | 支持 OpenAI Responses、OpenAI Chat Completions、OpenAI Decisions、OpenAI Embeddings                                                 |
| [Anthropic](https://www.anthropic.com)                      | 支持 Anthropic Messages                                                                                                             |
| [Amazon Bedrock](https://aws.amazon.com/bedrock/)           | Claude 模型使用 Anthropic Messages；其他模型使用 OpenAI Responses 或 Chat Completions                                               |
| [Google AI Studio](https://aistudio.google.com)             | 支持 OpenAI Chat Completions、OpenAI Embeddings                                                                                     |
| [Google Vertex AI](https://cloud.google.com/vertex-ai)      | Gemini 与开源模型使用 OpenAI Chat Completions，参见 [Vertex AI 模型](#我可以调用哪些-google-vertex-ai-模型)                         |
| [Microsoft Azure](https://ai.azure.com) (Microsoft Foundry) | Claude 模型使用 Anthropic Messages；其他模型使用 OpenAI Chat Completions 与 OpenAI Embeddings，OpenAI 模型另外支持 OpenAI Responses |
| [OpenRouter](https://openrouter.ai)                         | 支持 OpenAI Responses、OpenAI Chat Completions、Anthropic Messages、OpenAI Embeddings                                               |
| [Vercel AI Gateway](https://vercel.com/ai-gateway)          | 支持 OpenAI Responses、OpenAI Chat Completions、Anthropic Messages、OpenAI Decisions、OpenAI Embeddings                             |
| [xAI](https://x.ai)                                         | 支持 OpenAI Responses、OpenAI Chat Completions                                                                                      |

## 可用模型

你可以在 **AI Gateway → Connections & Models → Models** 下找到网关密钥能调用的全部模型列表。所有拥有网关访问权限的人都能打开此页，包括 Viewer 和 AI Gateway 角色。

该列表来自每个提供商连接：网关会请求提供商自己的 `/models` 端点，确认该连接能访问哪些模型。仅用于 OpenAI Decisions 或 OpenAI Embeddings 的模型会显示 **Decisions** 或 **Embeddings** 标记。

如果提供商在模型发现过程中拒绝了某个连接的 API 密钥，例如密钥已被轮换，
该连接会被标记为失败，网关不再向它路由请求。更新密钥，或在
**AI Gateway → Connections & Models → Connections** 中选择 **Retry**，即可恢复。

## 管理模型

网关管理员（Owner 和 Admin）可以按提供商连接配置模型：

1. 进入 **AI Gateway → Connections & Models → Models**，选择一个连接。
2. 用 **Enabled** 开关打开或关闭模型。
3. 选择 **Refresh models for this connection**，从提供商获取该连接当前的模型列表。

启用了全部模型的连接，也会允许提供商之后发布的模型。一旦你关闭其中一个模型，该连接就保留一份显式列表。选择 **Enable all**，即可回到允许所有模型的状态。

## 模型 ID

模型 ID 的形式是 `<connection>:<model>`，例如 `openai-prod:<model>` 或 `openrouter:openai/<model>`。前缀是处理该请求的提供商连接名，`<model>` 使用该提供商自己的命名。这种形式对所有提供商都适用，也是在同一模型有多个连接可选时唯一的区分方式。重命名连接会改变它的前缀，请同步更新仍在使用旧 ID 的客户端。

发送纯模型名的编码 agent 也适用于 OpenAI（`gpt-`、`codex-`、`ft:` 和 `text-embedding-`，位于 `/openai/v1/embeddings`）和 Anthropic（`claude-`）模型。此时网关会使用最早的、支持该请求 API 格式且已启用该模型的 OpenAI 或 Anthropic 连接。指向其他提供商的连接，例如 OpenRouter 或 Amazon Bedrock，从不用于纯模型名。

每个请求只发往一个连接。如果该连接失败，网关不会改用另一个连接重试。

## 按 API 密钥限制模型

你可以把每个 [网关 API 密钥](https://langfuse.com/docs/gateway/features/api-keys)限制在部分模型上。创建密钥时在 **Restrict models** 下添加模型模式，或之后在 **AI Gateway → Gateway keys** 中选择 **Edit key** 来修改。

模式只是在管理员[为某个连接启用](#管理模型)的范围内进一步收窄，从不会把模型打开。没有模式的密钥可以调用所有已启用的模型，包括之后才启用的模型。模式匹配[模型 ID](#模型-id) `<connection>:<model>`，不区分大小写。`*` 匹配任意字符，开头的 `-` 表示排除匹配的模型：

| 模式                                       | 密钥可以调用                                   |
| ------------------------------------------ | ---------------------------------------------- |
| `openai-prod:*`                            | `openai-prod` 连接的所有已启用模型             |
| `openai-prod:*`, `anthropic-prod:claude-*` | 上述模型，加上 `anthropic-prod` 的 Claude 模型 |
| `-openrouter:*`                            | 除 `openrouter` 连接之外的所有已启用模型       |

模式按名称指向连接。重命名连接会更新以它的完整名称开头的模式，但不会更新连接部分带通配符的模式，例如 `open*:*`。

## 高级连接设置

大多数连接用不到这些设置。当你添加或编辑 OpenAI、Anthropic、OpenRouter 连接，并想选择区域端点、通过自己的端点发送请求，或附加额外的 HTTP 请求头时，才需要使用。

### 自定义 Base URL

OpenAI、Anthropic、OpenRouter 连接可以把请求发到另一个提供相同 API 的端点，例如区域数据驻留端点或内部 LLM 代理。添加或编辑连接时，在 **Show advanced settings** 下设置 **API Base URL**。OpenAI 连接在 **Custom URL** 之外还提供区域数据驻留预设。

- URL 写到 API 版本为止，例如 `https://llm.example.com/v1`。Anthropic 的 URL 缺少 `/v1` 时会自动补上。不支持查询字符串、片段和 `{model}`。
- 修改已保存连接的 Base URL，需要重新提供它的 API 密钥和额外请求头的值。

  在 Langfuse Cloud 上，Base URL 必须使用 HTTPS，且不能指向私有网络地址。在自托管 Langfuse 上，私有地址默认被阻止，除非你允许，参见 [网关到 LLM
  提供商](https://langfuse.com/self-hosting/configuration/ai-gateway#gateway-to-providers)。

### 额外请求头

同样的连接可以在每个请求中携带额外的 HTTP 请求头，例如用于通过你的代理鉴权或标记流量。在 **Show advanced settings** 下添加。

- 承载提供商 API 密钥或控制 HTTP 连接的请求头不能设置：`Authorization`、`x-api-key`、`Host`、`Connection`、`Content-Length`、`Transfer-Encoding`、`Accept-Encoding`，以及其他逐跳请求头或 `Proxy-*` 请求头。
- 值以加密方式存储，之后不再显示。留空则保留已存储的值。

## 故障排查与常见问题

### 为什么我无法调用新模型？

提供商刚刚发布的模型，只有在启用了全部模型的连接上才能立刻可用。如果管理员在某个连接上关闭了任何一个模型，该连接就保留一份显式列表，新模型会一直处于关闭状态，直到管理员在 **AI Gateway → Connections & Models → Models** 中启用它们。如果列表里还没有该模型，请在这里选择 **Refresh models for this connection**。

### 为什么我的 Amazon Bedrock 连接列不出任何模型？

Bedrock 连接需要一个 [Amazon Bedrock API 密钥](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)和一个 AWS 区域。要列出模型，该密钥需要 `bedrock:ListFoundationModels` 和 `bedrock:ListInferenceProfiles` 权限。否则，请在该连接的模型页上为连接添加自定义模型。做[跨区域推理](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)时，用推理配置文件 ID 作为模型，例如 `bedrock-prod:global.<bedrock-model-id>`。

### 为什么我的 Microsoft Azure 连接列不出任何模型？

Microsoft Azure 连接需要一个 [Microsoft Foundry](https://ai.azure.com) 资源名，例如 `my-resource` 对应 `https://my-resource.services.ai.azure.com`，还需要该资源的 API 密钥，以及可选的 Foundry 项目名。请求按部署名寻址，所以连接的模型就是其项目中的部署，例如 `azure-prod:<deployment-name>`。

没有项目名时，网关列出该资源的默认项目，而并非每个资源都有默认项目。已连接资源上的部署不会被列出。如果无法列出部署，请把部署名作为自定义模型添加到连接的模型页。

### 我可以调用哪些 Google Vertex AI 模型？

Google Vertex AI 连接需要一个带 Vertex AI User 角色的[服务账号密钥](https://cloud.google.com/iam/docs/keys-create-delete)（JSON）和一个位置：`global`、多区域 `us` 或 `eu`，或某个单一区域如 `us-central1`。网关调用 Vertex AI 的 OpenAI 兼容 Chat Completions 端点，因此支持该端点提供的模型：Gemini，以及 Google 托管的开源模型，例如 Llama、DeepSeek、Qwen 和 gpt-oss。

该连接把 Gemini 模型列为 `google/<model>`，例如 `vertex-prod:google/<model>`。开源模型请在连接的模型页上作为自定义模型添加，使用它们的 Vertex AI 模型 ID，例如 `<publisher>/<model>`。

Vertex AI 上的 Claude 不由 Chat Completions 端点提供，所以 Vertex AI 连接无法调用 Claude 模型。

[再问一个问题](https://langfuse.com/docs/ask-ai)

**Langfuse AI Gateway 更新：**我们发布新的网关功能和提供商时，你会收到邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
