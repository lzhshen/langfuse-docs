---
title: 支出提醒
sidebarTitle: 支出提醒
description: 当组织的支出超过预设金额阈值时接收通知，更好地管理你的 Langfuse Cloud 成本。
---

# 支出提醒

**此功能在哪里可用？**

| 套餐       | 可用性 |
| ---------- | ------ |
| Hobby      | 不可用 |
| Core       | 可用   |
| Pro        | 可用   |
| Enterprise | 可用   |
| 自托管     | 不可用 |

配置支出提醒，当 **Langfuse Cloud** 账单超过预设金额阈值时接收邮件通知。这些提醒针对你为使用 Langfuse Cloud 而支付给 Langfuse 的费用，不包括你在 Langfuse 可观测性中追踪的 LLM 或模型成本（后者请参阅 [LLM 成本管理](https://langfuse.com/resources/engineering/llm-cost-management) 指南）。这能帮你监控 Langfuse 账单，并在意外费用发生前采取行动。

进入组织设置中的 **Billing** 标签页即可配置支出提醒。

想排查哪些项目或单元类型推动了你的用量，请参阅[监控组织用量](https://langfuse.com/docs/administration/billable-units#monitor-organization-usage)。

![在 Langfuse 中配置支出提醒](https://langfuse.com/images/docs/spend-alerts.png)

## 工作原理

支出提醒监控组织的 Langfuse Cloud 订阅总支出。你可以按组织的账单货币设置自定义阈值，并在支出越过这些上限时接收邮件通知。

**阈值计算：** 支出按预期账单总额评估，包括基础费用、按用量计费的费用、折扣与税费。

**监控频率：** 我们每 60-90 分钟检查一次各组织的用量，确保通知及时。

**通知：** 邮件提醒会发送给所有具备 **Owner** 或 **Admin** 角色的组织成员。每个已配置的提醒在每个计费周期内最多触发一次，避免通知疲劳。
