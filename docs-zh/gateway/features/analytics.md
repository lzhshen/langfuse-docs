---
title: 分析
seoTitle: "Langfuse AI Gateway 分析：按用户、密钥与模型查看成本与用量（beta）"
description: 按用户、API 密钥与模型跟踪 Langfuse AI Gateway 的成本、请求数和 token，并在网关的摄取项目中构建你自己的仪表盘。
---

# 分析

**Beta。** Langfuse AI Gateway 处于公开 beta 阶段，仍可能变化。

**分析**页面展示你的组织在网关上花了多少钱，以及谁在使用它。

你可以在 **AI Gateway → Overview** 下找到它。你能看到什么取决于你的角色：

- **所有者和管理员**能看到组织中全部的网关用量，包括 **User** 筛选器，以及每个用户的成本与请求数。选中用户后，**Gateway key** 筛选器会收窄为这些用户名下的密钥（不含服务账号密钥）。
- **拥有 AI Gateway 角色的人**只能看到用他们自己的网关密钥发出的请求。

  ![网关分析页面，展示总成本、请求数、token 数、成本随时间的变化，以及每个用户的成本与请求数](https://langfuse.com/images/docs/ai-gateway/analytics.png)

## 图表只使用网关数据

图表读取的是网关在其[摄取项目](https://langfuse.com/docs/gateway/get-started/admin-setup#configure-the-gateway)中记录的 generation。只有用网关密钥发出的调用会被计入。发送到同一项目的 SDK 追踪不会影响网关分析的数值。

分析需要已记录的追踪。`USAGE` [数据摄取
模式](https://langfuse.com/docs/gateway/features/tracing#ingestion-modes)就够了。在
数据摄取模式为 `NONE` 的自托管 Langfuse 上，页面会显示 "Gateway
requests are not recorded"，而不是图表。成本仍受[已知的
成本缺陷](https://langfuse.com/faq/all/ai-gateway-known-limitations)影响。

## 构建你自己的仪表盘

网关追踪就是普通的 Langfuse 追踪，因此管理员和所有者可以在摄取项目中构建自己的[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)：

- 要把图表限定为网关流量，请按元数据键 `langfuse.gateway.api_key.id` 筛选。
- 要为单个团队或成本中心做图表，请在创建密钥时添加[密钥元数据](https://langfuse.com/docs/gateway/features/api-keys#key-metadata)，并按 `langfuse.gateway.api_key.metadata.<key>` 筛选。

## 对网关支出设置告警

你可以创建[告警](https://langfuse.com/docs/observability/features/alerts)，在[摄取项目](https://langfuse.com/docs/gateway/get-started/admin-setup#configure-the-gateway)中监控成本或请求数。按用户、模型、网关密钥（`langfuse.gateway.api_key.id`）或[密钥元数据](https://langfuse.com/docs/gateway/features/api-keys#key-metadata)（例如团队或成本中心）筛选。

告警只会在跨过阈值时通知你，不会拦截流量。要在支出达到预算后阻止请求，
请设置[预算](https://langfuse.com/docs/gateway/features/budgets)。

**Langfuse AI Gateway 更新：** 我们发布新的网关功能与提供商时会给你发邮件。只发网关更新，不发垃圾邮件。

在 https://langfuse.com/docs/gateway/overview 订阅 Langfuse AI Gateway 更新。
