---
title: 预算
seoTitle: "Langfuse AI Gateway 预算：按密钥、用户和组织设置支出上限（beta）"
description: 设置预算，为每个网关密钥、每个用户以及整个组织在 Langfuse AI Gateway 上的支出设上限。预算达到后，网关会拒绝请求。
---

# 预算

**Beta。** Langfuse AI Gateway 处于公开测试版，仍可能发生变化。

预算就是支出上限：它限制网关流量最多可以花费多少美元。预算一旦达到，网关会拒绝新的请求，直到预算重置。已经在途的请求仍会完成。

你可以在 **AI Gateway → Budgets** 下管理预算。

![预算页面，包含组织预算、随时间变化的支出，以及一张列出网关密钥及其各自预算下支出的表格](https://langfuse.com/images/docs/ai-gateway/budgets.png)

## 预算类型

| 预算              | 上限                         | 谁可以设置                             |
| ----------------- | ---------------------------- | -------------------------------------- |
| API 密钥          | 一个网关密钥                 | 管理员和所有者，以及用户自己名下的密钥 |
| 用户              | 一个用户的全部网关密钥       | 管理员和所有者                         |
| [默认](#默认预算) | 没有单独预算的每个密钥或用户 | 管理员和所有者                         |
| [组织](#组织预算) | 组织的全部网关支出           | 管理员和所有者                         |

一个请求会计入所有适用于它的预算：它所用密钥的预算、密钥所有者的用户预算，以及组织预算。哪一个先达到，就拦截该请求。

## 设置预算

选择 **Add budget**，或在 **Users** 或 **API keys** 表格的某一行上选择 **Edit budget**。你也可以在[创建密钥](https://langfuse.com/docs/gateway/features/api-keys#create-a-key)时设置预算。行上的 [Show traces](https://langfuse.com/docs/gateway/features/api-keys#show-traces) 会打开该用户或该密钥的追踪。

预算按每天（00:00 UTC）、每周（周一）、每月（1 日）重置，或永不重置（默认）。它只统计设置之后的支出。改金额会保留已统计的支出；改重置周期会重新开始计数。

支出根据模型价格计算，所以带预算的密钥只能调用 Langfuse
有[价格](https://langfuse.com/docs/observability/features/token-and-cost-tracking)的模型。

## 默认预算

默认预算适用于每个没有单独预算的密钥或每个没有单独预算的用户，包括服务账号密钥。每个密钥或用户各自按自己的支出计入默认预算，彼此不共享。管理员和所有者从 **API keys** 和 **Users** 表格分别为密钥和用户设置一个默认值。

密钥或用户自己的预算会取代默认预算。移除它，该密钥或用户就回到默认预算。

## 组织预算

组织预算限制整个组织跨所有用户和密钥的网关支出总额。一个组织只有一个组织预算。管理员和所有者在 Budgets 页面设置它，该页面也会显示它当前的支出。

## 邮件提醒

在任一预算的 **Email alerts** 下，选择哪些阈值触发邮件：**85%**、**95%** 或 **100%**。新建预算默认选中 **100%**。

| 预算     | 收件人                 |
| -------- | ---------------------- |
| API 密钥 | 密钥所有者和组织所有者 |
| 用户     | 该用户和组织所有者     |
| 组织     | 组织所有者             |

每个阈值在每个重置周期内只发一次邮件。如果一个请求跨过多个阈值，只有新跨过的最高阈值会发送邮件。只修改提醒阈值，不会重发本周期内已发送的提醒。

在自托管 Langfuse 上，预算邮件需要[事务性
邮件](https://langfuse.com/self-hosting/configuration/transactional-emails)。

## 重置预算

在 **AI Gateway → Budgets** 上某个用户或 API 密钥的行菜单里，或在 **AI Gateway → Gateway keys** 上某个密钥处，选择 **Reset budget**。

重置会立即把当前周期的支出归零，同时保留上限、重置周期和提醒阈值，因此新周期内提醒可以再次触发。管理员和所有者可以重置任何用户或 API 密钥的预算；用户可以重置自己 API 密钥的预算。重置操作会记入[审计日志](https://langfuse.com/docs/administration/audit-logs)。

重置处于[默认预算](#默认预算)下的用户或密钥，会按当前默认上限为其创建一个自定义预算，
此后默认值的变更不再对它生效。组织预算无法重置。

## 预算达到时

网关返回 `429` 和错误码 `spend_limit_exceeded`，消息中会指明是哪个预算，例如：`This key's user has spent $12.00 of its $10.00 monthly budget.` 完整错误码列表参见 [AI Gateway 错误](https://langfuse.com/faq/all/ai-gateway-error-codes)。

要在下一个计划重置之前解除某个用户或密钥的封锁，可以[重置它的预算](#重置预算)或提高它的上限。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
