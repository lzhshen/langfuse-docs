---
title: 追踪
seoTitle: "使用 Langfuse AI Gateway 进行追踪（beta）"
description: Langfuse AI Gateway 为每次模型调用记录的内容、FULL 与 USAGE 两种摄取模式、网关追踪的存储位置，以及为它们补充信息的请求头。
---

# 追踪

**Beta。** Langfuse AI Gateway 处于公开 beta 阶段，仍可能发生变化。

网关会把它路由的每次模型调用记录为一条 Langfuse [generation](https://langfuse.com/docs/observability/data-model)。网关追踪就是普通的 Langfuse 追踪，因此你可以像对待 SDK 产生的追踪一样对它们做筛选、评估和图表分析。

![网关记录的 Codex 对话在 Langfuse 会话视图中的样子，包含消息、工具调用、成本和 token 用量](https://langfuse.com/images/docs/ai-gateway/tracing-session.png)

## 摄取模式

有多种摄取模式，由网关管理员在 **AI Gateway → Overview** 中为整个组织设置：

| 模式               | 记录的内容                                                                                                                                            | 适用场景                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `FULL`             | `USAGE` 记录的全部内容，再加上完整输入（system prompt、工具定义、消息、工具调用与结果）和流式输出（文本、推理或思考过程，以及带解析后参数的工具调用） | 你希望基于真实的提示词和响应做调试、评估或构建数据集             |
| `USAGE`（默认）    | 下面列出的字段，不含输入和输出                                                                                                                        | 你需要成本、用量和审计轨迹，但提示词和响应不能存储在 Langfuse 中 |
| `NONE`（仅自托管） | 什么都不记录。网关只做请求路由。                                                                                                                      | 你只想分发网关密钥而不是供应商密钥，且不需要任何追踪             |

<Details>
<Summary>`FULL` 与 `USAGE` 模式下记录的完整字段列表</Summary>

- 模型（供应商返回带日期的响应模型时以该模型为准），匹配到[模型价格](https://langfuse.com/docs/observability/features/token-and-cost-tracking)，以及 `temperature` 等标量模型参数（`FULL` 还会记录 `response_format` 这类结构化选项）
- token 用量，包括缓存 token 和推理 token，以及成本、延迟和首 token 时间
- 失败的调用记为 `ERROR` 级别并带上供应商的状态码和消息，客户端主动取消记为 `WARNING`
- 会话，按各编码 agent 自己的会话 ID 自动分组
- [追踪用户](https://langfuse.com/docs/gateway/features/api-keys#trace-user)，取决于密钥类型
- 网关密钥、它的[密钥元数据](https://langfuse.com/docs/gateway/features/api-keys#key-metadata)，以及元数据中的供应商连接，分别放在 `langfuse.gateway.api_key.*` 和 `langfuse.gateway.connection.*` 下

</Details>

使用 `FULL` 摄取模式的好处是，你可以观察并改进 agent 响应的质量。例如，你可以对生产流量运行 [LLM-as-a-Judge 评估](https://langfuse.com/docs/evaluation/get-started/online)，在[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)中审阅调用，或者把真实的提示词变成[数据集](https://langfuse.com/docs/evaluation/experiments/datasets)来改进你的方案。

用可选的[请求头](#请求头)添加标签、元数据、环境、会话或追踪名称。关于编码
agent 的调用如何分组为追踪和会话，参见相应的[编码 agent
指南](https://langfuse.com/integrations#developer-tools)。

## 请求头

任何客户端都可以发送这些可选请求头，为网关记录的追踪补充信息。它们在 `FULL` 和 `USAGE` 两种[摄取模式](#摄取模式)下都有效。各[编码 agent 指南](https://langfuse.com/integrations#developer-tools)会说明在哪里配置它们。

### 请求头

| 请求头                 | 格式                        | 作用                                                                                                                                                                                                                                                     |
| ---------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `langfuse-user-id`     | string                      | 追踪的[用户](https://langfuse.com/docs/observability/features/users)。仅在使用服务账户密钥时生效：用户密钥始终记录密钥所有者。参见[追踪用户](https://langfuse.com/docs/gateway/features/api-keys#trace-user)。                                           |
| `langfuse-session-id`  | string                      | 覆盖 agent 自己的[会话](https://langfuse.com/docs/observability/features/sessions)。                                                                                                                                                                     |
| `langfuse-environment` | string                      | 追踪的[环境](https://langfuse.com/docs/observability/features/environments)。值不合法时回退为 `default`。                                                                                                                                                |
| `langfuse-tags`        | comma-separated             | [标签](https://langfuse.com/docs/observability/features/tags)，会去除首尾空白并去重。                                                                                                                                                                    |
| `langfuse-metadata`    | comma-separated `key:value` | 顶层[元数据](https://langfuse.com/docs/observability/features/metadata)。在第一个冒号处切分，值保持字符串类型。字面逗号要百分号编码（`%2C`）。客户端无法修改的元数据请用[密钥元数据](https://langfuse.com/docs/gateway/features/api-keys#key-metadata)。 |
| `langfuse-trace-name`  | string                      | 覆盖默认的追踪名称（即 agent 名称）。                                                                                                                                                                                                                    |

示例：

```text
langfuse-user-id: jane@example.com
langfuse-environment: ci
langfuse-tags: claude-code,platform-team
langfuse-metadata: repo:langfuse-docs,branch:main
```

### 规则

- **不要在配置文件中写死 `langfuse-session-id` 或 `langfuse-trace-name`。** 静态会话 ID 会把你的所有会话合并成一个，静态追踪名称会重命名每一条追踪。要从环境变量按每次运行设置它们，并且只在你确实想要这种效果时才设置，例如脚本化运行或 CI 运行。
- 显式请求头优先于网关从 agent 推断出的值。空值会被忽略。
- `langfuse-environment` 必须符合[环境格式](https://langfuse.com/docs/observability/features/environments)：小写字母、数字、`-` 和 `_`，最长 40 个字符，且不能以 `langfuse` 开头。其他任何值都会记录为 `default`，请求仍然成功。
- 请求头的值会做百分号解码。字面 `%` 要编码为 `%25`，标签或元数据值里的逗号要编码为 `%2C`。
- 不合法的值会被丢弃，请求不会因此失败。

  当请求的全部上下文头合计超过 8 KiB 时，网关会忽略**所有**上下文头，
  包括 `traceparent` 和 `baggage`。每个值也上限 1 KiB。请把元数据和标签写短一些。

### 追踪上下文与 baggage

如果你的客户端已经在追踪自己的工作，例如使用 [Langfuse SDK](https://langfuse.com/docs/observability/sdk/overview) 或 OpenTelemetry，网关可以把它的 generation 记录进你的追踪里，而不是新起一条：

- **`traceparent`**（W3C Trace Context）：网关使用它的 trace ID，并把 generation 嵌套在发起调用的 span 之下。`tracestate` 会保留。Claude Code 的[轮次分组](https://langfuse.com/integrations/developer-tools/claude-code-gateway#turn-grouping)也是通过它实现的。
- **`baggage`**（W3C Baggage）：网关读取这些条目，键与 Langfuse 各 SDK 传播的一致：

| baggage 键                | 等同于                 |
| ------------------------- | ---------------------- |
| `langfuse_user_id`        | `langfuse-user-id`     |
| `langfuse_session_id`     | `langfuse-session-id`  |
| `langfuse_trace_name`     | `langfuse-trace-name`  |
| `langfuse_environment`    | `langfuse-environment` |
| `langfuse_tags`           | `langfuse-tags`        |
| `langfuse_metadata_<key>` | `langfuse-metadata`    |

两者都设置时，`langfuse-*` 请求头优先于 baggage 条目。与请求头一样，用户密钥会忽略 `langfuse_user_id`。

不要再用供应商 SDK 集成（例如 Langfuse 的 OpenAI 集成）追踪同一次模型
调用。否则该调用会被记录两次：一次由集成记录，一次由网关记录。

## 常见问题

### 网关会从编码 agent 推断出哪些上下文？

对于受支持的编码 agent，网关还会从 agent 自己的请求头和请求体中推断上下文：

- 会话 ID 成为 Langfuse 会话，并加上 agent 名称作为前缀（例如 `claude-code:<session uuid>`）。
- 原始 agent ID 保留在 `agent.*` 下的元数据中：`agent.name`、`agent.session_id`、子 agent 的 `agent.id`、`agent.parent_session_id`，以及若干 Codex 轮次字段。
- 供应商的请求 ID 存储在元数据键 `langfuse.gateway.upstream.request.id` 下。对它筛选就能找到单次调用。

关于会话和追踪如何分组，参见相应的[编码 agent 指南](https://langfuse.com/integrations#developer-tools)。

### 网关会在响应中添加哪些请求头？

网关在响应中添加以下请求头：

| 请求头                            | 出现时机                                                       | 值                                                                    |
| --------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------- |
| `langfuse-request-id`             | 每个响应，包括认证失败、网关错误和流式响应（随首批响应头发出） | 网关请求 ID，一个 UUIDv7                                              |
| `langfuse-trace-id`               | 产生 generation 的调用的响应                                   | 该 generation 的 trace ID，在 `traceparent` 和 agent 轮次分组之后计算 |
| `langfuse-observation-id`         | 产生 generation 的调用的响应                                   | 该 generation 的 observation ID                                       |
| `langfuse-organization-id`        | 解析出网关密钥之后                                             | 你的 Langfuse 组织 ID                                                 |
| `langfuse-project-id`             | 解析出网关密钥之后，且设置了摄取项目                           | 摄取项目 ID                                                           |
| `langfuse-provider`               | 网关调用供应商之后                                             | 供应商，例如 `openai`、`bedrock` 或 `openrouter`                      |
| `langfuse-provider-connection-id` | 网关调用供应商之后                                             | 处理该调用的供应商连接 ID                                             |

- 会产生 generation 的调用是 `POST /openai/v1/responses`、`/openai/v1/responses/compact`、`/openai/v1/chat/completions`、`/openai/v1/decisions` 和 `/anthropic/v1/messages`。供应商故障导致的 `502` 和 `504` 响应也会带上 trace ID 和 observation ID，因为这类响应仍然会记录一条 generation。列出模型、`count_tokens`，以及抵达供应商之前就被拒绝的请求（例如返回 `401` 的请求）不会带这些头。
- 记录是尽力而为的，因此极少数情况下返回的 trace ID 可能没有对应的已存储追踪。
- 网关的错误响应体也会把请求 ID 作为顶层 `request_id` 字段带上，采用各命名空间的原生错误格式。供应商返回的错误则保留其原始响应体。
- 请求 ID 会以元数据键 `langfuse.gateway.request.id` 存储在 generation 上。对它筛选就能找到该调用。
- 你自己的 `x-request-id` 请求头永远不会替换网关的请求 ID。它单独存储为 `langfuse.gateway.client.request.id`，且不会转发给供应商。
- 供应商自己的请求 ID 请求头（OpenAI 的 `x-request-id`、Anthropic 的 `request-id`）仍会原样透传。

要查看这些请求头，把 `-i` 加到 `curl` 调用里：

```sh
curl -si "$LANGFUSE_GATEWAY_HOST/openai/v1/chat/completions" \
  -H "Authorization: Bearer $LANGFUSE_GATEWAY_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"<model-id>","messages":[{"role":"user","content":"Say hello"}]}' \
  | grep -i '^langfuse-'
```

报告问题时请附上 `langfuse-request-id`。参见[报告问题](https://langfuse.com/faq/all/ai-gateway-report-issue)。

[再问一个问题](https://langfuse.com/docs/ask-ai)

**Langfuse AI Gateway 更新：** 我们发布新的网关功能和供应商支持时，你会收到邮件。只发网关更新，绝无垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
