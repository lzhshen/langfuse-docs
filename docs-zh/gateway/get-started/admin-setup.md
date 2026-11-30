---
title: 以管理员身份设置网关
seoTitle: "为团队设置 Langfuse AI Gateway（beta）"
description: 为组织设置 Langfuse AI Gateway。选择数据摄取项目和摄取模式，添加提供商连接，选择模型，并为团队授予访问权限。
---

# 以管理员身份设置网关

**Beta。** Langfuse AI Gateway 处于公开 beta 阶段，仍可能发生变化。

本页带你为组织设置 AI Gateway。请先阅读[核心概念](https://langfuse.com/docs/gateway/concepts)，了解网关的工作方式。如果你想以用户身份把网关接入自己的 coding agent 或 AI 应用，请前往[发送你的第一个请求](https://langfuse.com/docs/gateway/get-started/first-request)。

_**自托管 Langfuse？** 网关是一个独立服务，与 Langfuse 一起运行。参见[自托管 AI Gateway](https://langfuse.com/self-hosting/configuration/ai-gateway)。_

## 设置步骤

本指南帮助管理员完成 Langfuse Gateway 的设置。

<Steps>

### 配置网关

打开 **AI Gateway → Overview**，并选择：

- **项目**，即网关记录 generation 的地方
- [数据摄取模式](https://langfuse.com/docs/gateway/features/tracing#ingestion-modes)：`FULL`（输入与输出）或 `USAGE`（仅用量与成本，也是默认值）。自托管部署还提供 `NONE`（只路由，不记录）。

  ![网关设置页面，第一步是在 Full 与 Usage 两种数据摄取模式之间选择，以及选择用来记录的项目](https://langfuse.com/images/docs/ai-gateway/setup-ingestion-mode.png)

### 添加提供商连接

在同一页面上，选择 **Add connection**，为你想要使用的模型提供商添加 [API 密钥](https://langfuse.com/docs/gateway/concepts#credential-types)。连接的 **name** 会成为其[模型 ID](https://langfuse.com/docs/gateway/features/models#model-ids) 的前缀。

![添加连接对话框，包含提供商、名称和密钥字段](https://langfuse.com/images/docs/ai-gateway/setup-add-provider-credential.png)

关于可以添加哪些提供商，以及如何把连接指向你自己的端点，参见[支持的提供商](https://langfuse.com/docs/gateway/features/models#supported-providers)与[自定义基础 URL](https://langfuse.com/docs/gateway/features/models#custom-base-url)。

网关的提供商连接与项目的 [LLM
连接](https://langfuse.com/docs/administration/llm-connection)相互独立，后者为 Playground
与 LLM-as-a-Judge 提供支持。

### 配置允许使用的模型（可选）

默认情况下，一个连接允许提供商提供的所有模型，包括提供商之后才发布的模型。要把连接限制为选定的模型，请在该连接的模型页面上关闭模型。参见[模型与提供商](https://langfuse.com/docs/gateway/features/models#manage-models)。

### 设置支出预算（可选）

你可以选择在设置过程中设定一个组织预算和一个默认的每位用户预算。之后随时可以在 **AI Gateway → Budgets** 下添加或调整密钥、用户、默认和组织限额。参见[预算](https://langfuse.com/docs/gateway/features/budgets)。

### 为团队授予访问权限

用 **Notify your team** 给同事发邮件。还不在组织中的人会以 AI Gateway 角色被邀请：他们可以调用网关、管理自己的密钥，并查看自己用量的[分析](https://langfuse.com/docs/gateway/features/analytics)，但看不到任何项目。这个角色适合只需要调用模型的人，例如用网关接入 coding agent 的开发者。

你之后可以在组织的成员设置中更改任何人的角色，
例如让他们在数据摄取项目中看到自己的追踪。每个角色能做什么，参见[角色
与权限](https://langfuse.com/docs/administration/rbac)。

</Steps>

## 没看到预期内容？

- [为什么我打不开 Connections & Models 或 Gateway keys 这类 AI Gateway 页面？](https://langfuse.com/faq/all/ai-gateway-pages-missing)

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 下一步

- [让用户开始使用网关](https://langfuse.com/docs/gateway/get-started/first-request)

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
