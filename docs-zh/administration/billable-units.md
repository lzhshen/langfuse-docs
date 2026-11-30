---
title: 计费单元
description: 了解计费单元如何计算，并监控整个组织与单个项目内的用量。
---

# 计费单元

Langfuse 的[定价](https://langfuse.com/pricing)基于每个计费周期的计费单元数量。每条[追踪或观测](https://langfuse.com/docs/observability/data-model#observations-and-traces)、每个[评分](https://langfuse.com/docs/evaluation/scores/data-model#scores)或每份 [Topics 分面摘要](https://langfuse.com/docs/observability/features/topics#models-and-costs)都计为一个单元。

`Units` = `Count of Traces` + `Count of Observations` + `Count of Scores` + `Count of Facet Summaries`

在 Langfuse Cloud 上，使用[价格计算器](https://langfuse.com/pricing#pricing-calculator)估算月度成本。自托管的 Langfuse（OSS）在 MIT 许可证下免费，不按用量计费；对于自托管 Enterprise，计费单元是定价的一个组成部分。单元数量还能帮助你在规划自托管部署规模时估算数据量。

## 监控用量

组织视图会展示跨项目的全部四种单元类型。项目仪表盘则展示追踪、观测与评分的数量。这两种视图在 Langfuse Cloud 与自托管部署上都可用。

排查用量增长时，先从组织概览入手，再打开相关项目的仪表盘查看更细的信息。如果你已经知道要检查哪个项目，直接进入该项目的仪表盘即可。

<Steps>

### 对比各项目的用量

在 **Organization Settings** 中，打开你所使用部署对应的页面。其中的 **Usage breakdown** 图表展示组织内所有项目的单元数量。

| 部署           | 页面        | 所需的组织角色 |
| -------------- | ----------- | -------------- |
| Langfuse Cloud | **Billing** | Owner          |
| 自托管         | **Usage**   | Owner 或 Admin |

![组织用量明细，按项目堆叠展示每日单元数量，带有按项目和按类型切换、日期范围选择器以及 CSV 下载](https://langfuse.com/images/changelog/2026-10-06-organization-usage-breakdown.png)

- **选择时间范围。** 预设范围从 **Past 1 day** 到 **Past 1 year**，会按小时、天、周或月自动分桶。所有分桶都使用 UTC。
- **选择分组方式。** 选择 **By project** 找出造成峰值的项目，或选择 **By type** 对比追踪、观测、评分与分面摘要。
- **导出数据。** 使用 **Download as CSV** 做离线分析，或把用量分摊到各个团队。每一行代表一个时间分桶、一个项目与一种单元类型。

  自定义日期范围最长可覆盖一年。

### 查看单个项目内的用量

打开你有权限访问的项目，进入 **Dashboards**，选择 **Langfuse Usage Management**，它是 Langfuse 的[精选仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)之一。该视图只统计该项目的单元数量。

要估算一个月内的用量，选择最近 30 天，并把 **Total Trace Count**、**Total Observation Count** 与 **Total Score Count** 相加（包含数值型与分类型评分组件）。如果该项目使用了 Topics，还要加上同一时间段内组织用量明细中的分面摘要。

![Langfuse Usage Management 仪表盘，展示追踪、观测与评分的总数](https://langfuse.com/images/docs/self-hosted-usage-management-dashboard.png)

例如，一个没有分面摘要的项目会按如下方式统计单元数量：

`Units` = `20,070 Traces` + `119,500 Observations` + `561 Scores` = `140,131 units / month` (≈ `1,681,572 units / year`)

</Steps>

在 Langfuse Cloud 上，你还可以配置[支出提醒](https://langfuse.com/docs/administration/spend-alerts)，当组织的账单超过金额阈值时接收邮件通知。

## 常见问题

### 如何在 Langfuse Cloud 中跟踪我的用量？

按照上文[用量监控流程](#监控用量)，从组织概览开始，或检查单个项目。

### Langfuse 功能创建的单元会计入计费单元吗？

会。无论追踪、观测与评分是由你的应用发送，还是由 LLM-as-a-Judge、标注队列或实验等 Langfuse 功能创建，都会计入。Topics 生成的每份分面摘要也会计数。

### 如何优化我的 Langfuse Cloud 用量以降低成本？

如果你的应用规模扩大，并且想优化 Langfuse Cloud 成本，请查看[这份指南](https://langfuse.com/faq/all/cutting-costs)。

[再问一个问题](https://langfuse.com/docs/ask-ai)
