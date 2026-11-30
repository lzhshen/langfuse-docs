---
title: LLM 连接
description: 为 Playground、LLM-as-a-Judge 评估与 Topics 配置模型提供商连接。
sidebarTitle: LLM 连接
---

# LLM 连接

LLM 连接用于在 Langfuse Playground 中调用模型，也用于 LLM-as-a-Judge 评估和 [Topics](https://langfuse.com/docs/observability/features/topics)。

它们不影响已摄取追踪的 token 价格，因为成本由[模型定义](https://langfuse.com/docs/observability/features/token-and-cost-tracking#infer)推断得出；如果 Langfuse 没有为某个模型提供定义，可以[添加自定义模型定义](https://langfuse.com/docs/observability/features/token-and-cost-tracking#custom-model-definitions)，并可选地配置[价格分层](https://langfuse.com/docs/observability/features/token-and-cost-tracking#pricing-tiers)。

## 设置

**通过 UI**

选择连接的可用范围：

- **组织连接**：前往 **Organization Settings > LLM Connections**，创建组织内每个项目都会继承的连接。组织所有者和管理员可以管理这些连接。
- **项目连接**：前往 **Project Settings > LLM Connections**，为单个项目创建连接。

点击 **Add new LLM API key**，然后输入连接名称和你想要使用的模型的凭据。

_[视频：添加 LLM 连接](https://static.langfuse.com/docs-videos/2026-03-06-add-llm-connection-v3.mp4)：Project Settings > “LLM Connections”。点击 “+ Project Connection”，选择 LLM 适配器（openai），输入提供商名称（openai-support）和 API 密钥，然后点击 “Create connection”；Langfuse 会校验该密钥，新连接随即出现在 Project connections 下。“Show advanced settings” 中包含 base URL 和自定义模型。_

**通过 API**

你可以使用 [API](https://langfuse.com/docs/api-and-data-platform/features/public-api)，配合项目级 API 密钥管理项目连接：

```bash
GET /api/public/llm-connections
PUT /api/public/llm-connections
DELETE /api/public/llm-connections/{id}
```

### 通过 API 管理组织连接

**该功能在哪里可用？**

| 套餐        | 可用性 |
| ----------- | ------ |
| Hobby       | 不可用 |
| Core        | 不可用 |
| Pro         | 不可用 |
| Enterprise  | 可用   |
| Self Hosted | 企业版 |

使用[组织级 API 密钥](https://langfuse.com/docs/administration/scim-and-org-api)管理组织连接：

```bash
GET /api/public/organizations/llm-connections
PUT /api/public/organizations/llm-connections
DELETE /api/public/organizations/llm-connections/{id}
```

## 组织连接与项目连接

组织连接让你为组织内的每个项目一次性配置共享的 LLM 凭据。项目会自动继承每个组织连接。

同名的项目连接会覆盖该项目的组织连接。两个连接必须使用相同的提供商适配器。例如，项目可以用不同的 OpenAI 凭据、base URL 或自定义模型覆盖名为 `openai-production` 的组织连接，但不能在该名称下改用 Anthropic 适配器。

删除项目覆盖后，项目会重新继承组织连接。在 **Project Settings > LLM Connections** 中，继承的连接和被覆盖的连接都有标记，你可以看到项目使用的是哪套凭据。

## 支持的提供商

Langfuse 平台目前支持以下 LLM 提供商：

- OpenAI
- Azure OpenAI
- Anthropic
- Google AI Studio
- Google Vertex AI
- Amazon Bedrock
- TypeSafe，可直接连接，也可通过 Vercel AI Gateway 或 OpenRouter 连接，用于 [Jev 评估器](https://langfuse.com/faq/all/decision-model-typesafe-jev)

开启 **Enable default models** 后，提供商的默认模型会出现在 Playground 和评估器的模型选择器中。如果要使用不在该列表中的模型，例如更新的模型、微调模型或位于代理后面的模型，请在连接设置的 **Custom models** 下添加。

如果第三方 LLM 提供商的 API schema 实现了我们支持的某个提供商适配器的 schema，你也可以连接它们。例如，你可以用 Langfuse 中的 OpenAI 适配器连接 Mistral 的 OpenAI 兼容 API。

### Amazon Bedrock

Bedrock 连接使用 AWS 访问密钥、[Amazon Bedrock API 密钥](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)或 [IAM 角色](#使用-iam-角色认证)认证。凭据需要 `bedrock:InvokeModel` 和 `bedrock:InvokeModelWithResponseStream` 权限。

#### 使用 IAM 角色认证

**该功能在哪里可用？**

| 套餐        | 可用性 |
| ----------- | ------ |
| Hobby       | 不可用 |
| Core        | 不可用 |
| Pro         | 不可用 |
| Enterprise  | 可用   |
| Self Hosted | 企业版 |

Langfuse 可以在你的 AWS 账户中代入 IAM 角色，而不必保存 AWS 凭据。Langfuse 通过自己的跨账户角色代入你的角色，并传递一个对该连接唯一的外部 ID。把 **Authentication Method** 设为 **IAM role** 并输入你的角色 ARN。随后 Langfuse UI 会显示外部 ID，以及需要添加到该角色的信任策略和权限策略。IAM 角色连接只能在 UI 中创建，无法通过[公开 API](https://langfuse.com/docs/api-and-data-platform/features/public-api)创建。

在自托管部署中，运维人员必须先把
[`LANGFUSE_CROSS_ACCOUNT_ROLE_ARN`](https://langfuse.com/self-hosting/configuration#cross-account-role)
设置为 Langfuse 在代入你的角色之前所使用的角色。缺少该设置时，
**IAM role** 选项不可用。

## 高级配置

### 额外的提供商选项

提供商选项**不在 Project Settings > LLM Connections 页面中设置**，
而是在 [Playground](https://langfuse.com/docs/prompt-management/features/playground) 中选择 LLM 连接时，或在
[LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) 评估器的
配置过程中设置。

通过已创建的 LLM 连接发起的 LLM 调用可以用一小组参数配置，例如 `temperature`、`top_p` 和 `max_tokens`。

不过，许多 LLM 提供商在调用模型时还允许额外参数，包括 `reasoning_effort`、`service_tier` 等。这些参数在不同提供商之间往往并不相同。

你可以用一个 JSON 对象为所有 LLM 调用提供额外配置。在模型参数设置中，你会在底部看到一个 "provider options" 字段。该字段允许你输入 LLM 提供商 API 端点所接受的键值对。

支持的额外字段请参阅提供商的 API 参考：

- [Anthropic Messages API 参考](https://docs.anthropic.com/en/api/messages)
- [OpenAI Chat Completions API 参考](https://platform.openai.com/docs/api-reference/chat/create)
- [Google Gemini API 参考](https://ai.google.dev/api)
- [Google Vertex AI Gemini API 参考](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference)

该功能目前适用于以下适配器：

- Anthropic
- OpenAI
- Google AI Studio
- Google Vertex AI
- AWS (Amazon Bedrock)

在 OpenAI gpt-5 调用上强制把 reasoning effort 设为 `minimal` 的示例：

![追踪详情](https://langfuse.com/images/docs/llm-connection-provider-options.png)

为 Google 模型（Google AI Studio 和 Google Vertex AI）控制思考过程的提供商选项示例：

```json
{
  "thinkingLevel": "MEDIUM",
  "thinkingBudget": 2048
}
```

`thinkingLevel` 控制推理深度，`thinkingBudget` 设置用于思考的 token 预算。这些选项仅对支持思考的 Google 模型有效。

### 故障排查："Blocked IP address detected"

Langfuse 在代表你调用端点之前，会用服务端请求伪造（SSRF）拒绝列表校验每个 LLM 连接的 base URL。保存或测试连接时会执行该检查，Playground、LLM-as-a-Judge 评估器和实验的每次出站请求也会检查，包括每一次重定向。

URL 被拒绝并报出 `Blocked IP address detected`（或 `Blocked hostname detected`）的情形包括：主机名解析到私有、回环、链路本地或其他保留地址段，例如 `10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`、`127.0.0.0/8`、`169.254.0.0/16` 及其 IPv6 等价地址；或者主机名本身被封禁，例如 `localhost`、`*.internal`、`host.docker.internal`。公网 IP 地址和公网主机名不会被封禁。无法解析的主机名同样会被拒绝。

- **Langfuse Cloud**：拒绝列表始终生效且无法放宽，base URL 必须使用 `https://`。请把连接指向可公开解析的端点，例如具有公网主机名的网关。
- **自托管**：用 `LANGFUSE_LLM_CONNECTION_WHITELISTED_HOST`、`LANGFUSE_LLM_CONNECTION_WHITELISTED_IPS` 或 `LANGFUSE_LLM_CONNECTION_WHITELISTED_IP_SEGMENTS` 放行指定的内部端点，或者用 `LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS` 把出站 LLM 请求限制在一个非空的主机白名单中（均为逗号分隔的列表）。列在 `_WHITELISTED_HOST` 中的主机名会完全跳过 IP 检查；`_IPS` 和 `_IP_SEGMENTS` 会与该主机名解析出的每个 IP 地址逐一比对；`_ALLOWED_HOSTS` 只允许列表中的主机名（这些主机名同样绕过私有 IP 检查），并拒绝其他所有主机，包括提供商的默认主机和 Langfuse AI（[Halo](https://langfuse.com/self-hosting/configuration/halo)，即 Langfuse 助手，使用自己的提供商客户端，因此不在覆盖范围内）。没有任何设置可以针对所有目标关闭该检查：每个内部端点都必须显式列出，因为这些列表中的任何条目都免于 SSRF 防护。Webhook、blob 存储集成和外部媒体存储使用各自的变量；参见[出站 URL 白名单](https://langfuse.com/self-hosting/configuration/hardening#outbound-url-allowlists)。

### 通过网关连接

如果你通过 OpenAI 兼容网关（如 [LiteLLM](https://langfuse.com/integrations/gateways/litellm)、[OpenRouter](https://langfuse.com/integrations/gateways/openrouter) 或 [Portkey](https://langfuse.com/integrations/gateways/portkey)）路由 LLM 调用，可以把它作为 Playground 和 LLM-as-a-Judge 评估使用的 LLM 连接。

配置步骤如下：

1. 前往 **Project Settings** > **LLM Connections**，点击 **Add new LLM API key**。
2. 选择 **OpenAI** 作为提供商。
3. 输入网关的 API 密钥。
4. 在 **Advanced Settings** 下，把 **Base URL** 设置为网关的端点，例如 `https://your-litellm-instance.com/v1`。
5. 添加网关暴露的**自定义模型名称**。

要让 LLM-as-a-Judge 评估正常工作，网关必须以 OpenAI 格式支持 [工具
调用](https://platform.openai.com/docs/guides/function-calling)，这样
LLM-as-a-Judge 评估才能成功运行。

对于 OpenAI 兼容网关，下面是一个示例工具调用请求，网关必须处理该请求才能支持 Langfuse 中的 LLM-as-a-Judge：

```bash /<host set in project settings>/ /<api key entered in project settings>/ /<custom header set in project settings>/ /<model set in project settings>/
curl -X POST 'https://<host set in project settings>/chat/completions' \
-H 'accept: application/json' \
-H 'content-type: application/json' \
-H 'authorization: Bearer <api key entered in project settings>' \
-H 'x-test-header-1: <custom header set in project settings>' \
-H 'x-test-header-2: <custom header set in project settings>' \
-d '{
  "model": "<model set in project settings>",
  "temperature": 0,
  "top_p": 1,
  "frequency_penalty": 0,
  "presence_penalty": 0,
  "max_tokens": 256,
  "n": 1,
  "stream": false,
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "extract",
        "parameters": {
          "type": "object",
          "properties": {
            "score": {
              "type": "string"
            },
            "reasoning": {
              "type": "string"
            }
          },
          "required": [
            "score",
            "reasoning"
          ],
          "additionalProperties": false,
          "$schema": "http://json-schema.org/draft-07/schema#"
        }
      }
    }
  ],
  "tool_choice": {
    "type": "function",
    "function": {
      "name": "extract"
    }
  },
  "messages": [
    {
      "role": "user",
      "content": "Evaluate the correctness of the generation on a continuous scale from 0 to 1. A generation can be considered correct (Score: 1) if it includes all the key facts from the ground truth and if every fact presented in the generation is factually supported by the ground truth or common sense.\n\nExample:\nQuery: Can eating carrots improve your vision?\nGeneration: Yes, eating carrots significantly improves your vision, especially at night. This is why people who eat lots of carrots never need glasses. Anyone who tells you otherwise is probably trying to sell you expensive eyewear or does not want you to benefit from this simple, natural remedy. It'\''s shocking how the eyewear industry has led to a widespread belief that vegetables like carrots don'\''t help your vision. People are so gullible to fall for these money-making schemes.\nGround truth: Well, yes and no. Carrots won'\''t improve your visual acuity if you have less than perfect vision. A diet of carrots won'\''t give a blind person 20/20 vision. But, the vitamins found in the vegetable can help promote overall eye health. Carrots contain beta-carotene, a substance that the body converts to vitamin A, an important nutrient for eye health.  An extreme lack of vitamin A can cause blindness. Vitamin A can prevent the formation of cataracts and macular degeneration, the world'\''s leading cause of blindness. However, if your vision problems aren'\''t related to vitamin A, your vision won'\''t change no matter how many carrots you eat.\nScore: 0.1\nReasoning: While the generation mentions that carrots can improve vision, it fails to outline the reason for this phenomenon and the circumstances under which this is the case. The rest of the response contains misinformation and exaggerations regarding the benefits of eating carrots for vision improvement. It deviates significantly from the more accurate and nuanced explanation provided in the ground truth.\n\n\n\nInput:\nQuery: {{query}}\nGeneration: {{generation}}\nGround truth: {{ground_truth}}\n\n\nThink step by step."
    }
  ]
}'
```

### OpenAI Responses API 端点

一些 OpenAI 兼容提供商暴露的是 [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses)，而不是 Chat Completions API。对于这些提供商，请在 OpenAI LLM 连接上启用 **Use Responses API**，这样 Langfuse 就会通过 Responses API 发送 Playground、LLM-as-a-Judge 和提示词实验请求。

例如，要通过 Bedrock Mantle 端点在 Amazon Bedrock 上使用 OpenAI 模型：

1. 前往 **Project Settings** > **LLM Connections**，点击 **Add new LLM API key**。
2. 选择 **OpenAI** 作为提供商。
3. 输入你的 [Amazon Bedrock API 密钥](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)。
4. 在 **Advanced Settings** 下，把 **Base URL** 设置为 `https://bedrock-mantle.<aws-region>.api.aws/openai/v1`。
5. 启用 **Use Responses API**。
6. 添加你的 Bedrock 账户中可用的**自定义模型名称**，例如 `openai.gpt-5.5` 或 `openai.gpt-5.4`。
