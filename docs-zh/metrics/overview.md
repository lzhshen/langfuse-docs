---
title: 概述
seoTitle: "LLM 指标与分析"
description: 用开源指标在多个维度上追踪延迟、成本和质量，改进你的 LLM 应用。
---

# 指标

Langfuse 指标从[可观测性](https://langfuse.com/docs/observability)与[评估](https://langfuse.com/docs/evaluation)的追踪中提炼出可行动的洞察。

指标可以通过[可自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)和 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api) 灵活切片与组合。设置[告警](https://langfuse.com/docs/observability/features/alerts)，在指标越过阈值时收到通知。

关于如何判断哪些指标值得追踪，以及如何把看到的结果转化为具体修复，请阅读 [Langfuse Academy 中的监控课程](https://langfuse.com/academy/monitoring)及其[错误分析](https://langfuse.com/academy/monitoring/error-analysis)章节。

![Langfuse 指标仪表盘，展示追踪量、模型成本、评估评分、观测趋势和模型使用情况](https://langfuse.com/images/docs/llm-analytics.png)

## 功能

- [自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)
- [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api)
- [导出到 PostHog](https://langfuse.com/integrations/analytics/posthog)
- [导出到 Mixpanel](https://langfuse.com/integrations/analytics/mixpanel)

## 指标与维度

指标：

- **质量**：通过用户反馈、基于模型的评分、人工参与的评分样本，或经由 SDK/API 的自定义评分来衡量（见[评分](https://langfuse.com/docs/evaluation/overview)）。质量既按时间评估，也按提示词版本、LLM 和用户评估。
- **成本与延迟**：被准确度量，并按用户、会话、地域、功能、模型和提示词版本拆分。
- **数据量**：基于数据摄取（ingestion）的追踪与所用 token。

维度：

- 追踪名称：通过给追踪添加 `name` 字段，区分不同的用例、功能等。
- 用户：按用户追踪使用量与成本。只需给追踪添加 `userId`（[文档](https://langfuse.com/docs/observability/features/users)）。
- 标签：通过给追踪添加[标签](https://langfuse.com/docs/observability/features/tags)，筛选不同的用例、功能等。
- 发布与版本号：追踪 LLM 应用的变更如何影响你的指标。

确切定义请参考 [Metrics API 文档](https://langfuse.com/docs/metrics/features/metrics-api)。
