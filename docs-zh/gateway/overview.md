---
title: 概述
seoTitle: "Langfuse AI Gateway（beta）"
description: 通过 Langfuse 转发 OpenAI 与 Anthropic API 调用，追踪每一次模型调用，把提供商密钥集中到一处，并跟踪成本，无需改动 SDK 或代码。
---

# AI Gateway

**Beta。** **Langfuse AI Gateway** 处于公开 beta 阶段，仍可能变化。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。

图：AI Gateway 概述。

1. 编码 agent 或 AI 应用向运行在 Langfuse 中的 AI Gateway 发送请求。
2. AI Gateway 用网关密钥验证用户，并把模型名与 URL 映射为一条有效的模型提供商请求。
3. AI Gateway 调用外部模型提供商（OpenAI、Anthropic），并把响应返回给客户端。
4. Langfuse 追踪以不同的追踪选项捕获请求数据。

AI 正被用在公司的许多不同领域：工程师使用编码 agent，生产环境里往往有几十个 AI 应用在内部或对外运行。公司需要对不断增长的 AI 使用保持可见性与控制力，回答这类问题：

- 我们组织里谁在使用哪些模型？
- 我们用它做什么？
- 它花了多少钱？
- 它是否安全？
- 我们如何优化它？

**Langfuse AI Gateway** 是治理全部 AI 流量的统一入口，易于托管、推广与强制执行。它可以把所有请求原生记录到 Langfuse，供你分析 AI 使用情况并据此决策。

如果你有反馈、问题或功能需求，请[在 GitHub 上提出](https://github.com/orgs/langfuse/discussions/19686)。

![Gateway 分析页面，展示总成本、请求数、token 数、成本随时间的变化，以及每个用户的成本与请求数](https://langfuse.com/images/docs/ai-gateway/analytics.png)

## Langfuse AI Gateway 能做什么

多数网关只告诉你 AI 花了多少钱。经过 **Langfuse AI Gateway** 的每次调用都会成为一条完整的 Langfuse 追踪，因此它不止于此。

- **看清花销。** 每次调用的成本与用量都会汇总到一个[AI 支出仪表盘](https://langfuse.com/docs/gateway/features/analytics)，可按模型与提供商查看。
- **知道是谁花的。** 每个[密钥](https://langfuse.com/docs/gateway/features/api-keys)都属于一个人或一项服务，并可携带团队或成本中心，因此 AI 支出能按你公司的组织方式拆分。
- **了解钱花在了什么上。** 每次调用都可以记录为一条[完整的追踪](https://langfuse.com/docs/gateway/features/tracing)。你能看到某个应用或团队实际用模型做了什么，并使用你在 Langfuse 中已有的搜索、评估与标注。或者直接问 [Halo](https://langfuse.com/docs/api-and-data-platform/features/halo)：「这个团队用 Claude Code 做什么？」
- **管控模型使用。** 集中[审批模型](https://langfuse.com/docs/gateway/features/models)，让昂贵或未经审查的模型无法悄悄混入。
- **限制花销。** 按密钥、按用户或为整个组织设置[预算](https://langfuse.com/docs/gateway/features/budgets)。
- **逐步采用更深入的追踪。** 通过强制使用网关来确保记录每一次模型调用，并允许各团队通过 [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) 或我们 50 多个[集成](https://langfuse.com/integrations)之一，向 Langfuse 中的 AI 追踪逐步补充更多细节（例如复杂 agent 的工具调用执行）。OpenTelemetry 分布式追踪会在 Langfuse 内合并这些追踪。
- **把 Langfuse 当作 agent 的记忆。** Langfuse 中的所有数据都可以通过 [MCP](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) 与 [CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) 访问，因此你可以让 agent 搜索它过去发出的全部 AI 请求，这是自我改进循环的基础。
- **把指标与原始日志导出到[数据湖](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)。** 这让财务与数据团队可以运行任何自定义的下游流程。

## 路线图

这仅仅是开始。我们为 AI Gateway 制定了完整的路线图，帮助你治理 AI 使用：

- **可靠性：** 提供商之间的回退
- **安全：** 护栏、PII 脱敏
- **访问：** 用户预配（SCIM）
- **更多提供商：** Vertex，以及支持网关 API 格式的自定义提供商
- **模型路由：** 为任务自动挑选最佳模型

如果你有兴趣在其中一项上成为设计伙伴，[联系我们](https://langfuse.com/talk-to-us)。

## 快速开始

根据你的角色，你大概想：

- [为你的组织设置网关](https://langfuse.com/docs/gateway/get-started/admin-setup)（管理员）
- [开始使用你所在组织的网关发送 LLM 调用](https://langfuse.com/docs/gateway/get-started/first-request)（用户）

想进一步了解网关、密钥与模型路由如何配合，请阅读[核心概念](https://langfuse.com/docs/gateway/concepts)。

**开始使用 Langfuse** [注册](https://langfuse.com/cloud)
