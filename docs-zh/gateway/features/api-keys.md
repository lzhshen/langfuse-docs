---
title: 认证
seoTitle: "Langfuse AI Gateway API 密钥：用户密钥与服务账号密钥（beta）"
description: 网关 API 密钥让客户端通过认证访问 Langfuse AI Gateway。了解用户密钥与服务账号密钥的区别、谁能创建它们、它们在何时失效，以及它们如何设置追踪用户。
---

# 认证

**Beta。** Langfuse AI Gateway 处于公开测试版，仍可能发生变化。

客户端使用 API 密钥向 Langfuse AI Gateway 完成认证。随后网关把用户及其请求内容映射到组织设置、模型提供商 API 密钥和请求路由。更多细节参见[概念页](https://langfuse.com/docs/gateway/concepts#architecture)。

## 用户密钥与服务账号密钥

每个密钥要么是用户密钥，归属于创建它的人；要么是服务账号密钥，归属于组织：

|                | 用户密钥                                 | 服务账号密钥                                                              |
| -------------- | ---------------------------------------- | ------------------------------------------------------------------------- |
| **用于**       | 编码 agent、本地开发                     | CI、共享服务                                                              |
| **谁可以创建** | 任意网关用户                             | 管理员/所有者                                                             |
| **追踪用户**   | 密钥所有者的邮箱                         | 客户端的 `langfuse-user-id`，没有则用密钥名称。参见[追踪用户](#用户-id)。 |
| **何时失效**   | 被撤销或过期，或所有者失去网关访问权限时 | 被撤销或过期时。成员关系变化不影响它。                                    |

两种密钥都能调用组织的[提供商连接](https://langfuse.com/docs/gateway/features/models)所允许的全部模型，除非你[限制密钥可用的模型](#模型限制)。

## 创建密钥

1. 进入 **AI Gateway → Gateway keys**，选择 **Create key**。
2. 管理员和所有者选择 **Issued as**：**My user** 或 **Service account**。其他用户看不到这个选项，总是创建用户密钥。
3. 输入一个描述用途的**名称**，例如 `Checkout agent` 或 `CI release pipeline`。名称会显示在密钥列表中，服务账号密钥还用它作为[追踪用户](#用户-id)。
4. 可选地设置**过期时间**。
5. 可选地以键值对形式添加[**元数据**](#密钥元数据)。
6. 可选地设置[**预算**](https://langfuse.com/docs/gateway/features/budgets)。
7. 选择 **Create key** 并复制密钥串。它只显示一次。

![创建网关密钥对话框，包含 Issued as 选项、名称、过期时间和元数据字段](https://langfuse.com/images/docs/ai-gateway/create-key.png)

创建、编辑和撤销密钥都会记录到[审计日志](https://langfuse.com/docs/administration/audit-logs)。

<span id="show-traces" />
在 **AI Gateway → Gateway keys** 中，从密钥的行菜单里还可以 **Edit key** 或[重置预算](https://langfuse.com/docs/gateway/features/budgets#reset-a-budget)。在某个密钥上选择 **Show traces**，或在[预算](https://langfuse.com/docs/gateway/features/budgets#set-a-budget)页面的某个用户或 API 密钥上选择它，就能在数据摄取项目中打开该用户或该密钥的追踪，前提是你有访问权限。

## 密钥元数据

密钥上的元数据让你能对网关流量做分段和归因。添加这样的键值对：

- `team: platform`
- `cost_center: 4711`
- `environment: production`

网关会把它们附加到用该密钥记录的每条 generation 上，路径为 `langfuse.gateway.api_key.metadata.<key>`。基于这些键筛选追踪、观测和[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)图表，查看某个团队、成本中心或服务的使用量与成本。

要稍后修改元数据，在 **AI Gateway → Gateway keys** 中选中该密钥并选择 **Edit key**。

## 模型限制

你可以在创建密钥时或之后用 **Edit key**，通过类似 `openai-prod:*` 或 `-openrouter:*` 的模式，把密钥限制到部分已启用的模型。模式语法参见[按 API 密钥限制模型](https://langfuse.com/docs/gateway/features/models#restrict-models-per-key)。

## 用户 ID

网关根据密钥类型设置[追踪用户 ID](https://langfuse.com/docs/observability/features/users)：

| 密钥类型     | 用户 ID                                                                                                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 用户密钥     | 始终是所有者的邮箱；邮箱未知时用其 Langfuse 用户 ID。客户端无法覆盖它，所以用户密钥产生的追踪总能显示是谁发起了调用。                                                                                                               |
| 服务账号密钥 | `langfuse-user-id` [请求头](https://langfuse.com/docs/gateway/features/tracing#headers)或 baggage 条目，因此你可以传递终端用户的 ID。没有它时，网关使用密钥名称，除非该调用运行在你自己的追踪内部，此时你的 span 上的用户仍然生效。 |

每条 generation 还会记录以下与用户相关的元数据字段：

| 字段                                     | 值                                                          |
| ---------------------------------------- | ----------------------------------------------------------- |
| `langfuse.gateway.user_id_source`        | 用户 ID 的来源：`api_key_owner`、`client` 或 `api_key_name` |
| `langfuse.gateway.api_key.id`            | 网关密钥的 ID                                               |
| `langfuse.gateway.api_key.name`          | 网关密钥的名称                                              |
| `langfuse.gateway.api_key.owner.user_id` | 密钥所有者的 Langfuse 用户 ID（仅用户密钥）                 |
| `langfuse.gateway.api_key.owner.name`    | 密钥所有者的名称（仅用户密钥）                              |

要同时按团队或成本中心归因追踪，请添加[密钥元数据](#密钥元数据)。

用户密钥所有者在失去网关访问权限的那一刻起，该密钥即失效：他们
离开组织、角色变成无法调用网关的角色（例如 Viewer），或注销自己的
Langfuse 账号。服务账号密钥不受影响，因此共享服务请用它。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
