---
title: 从 UI 导出
sidebarTitle: 从 UI 导出
description: 从 UI 导出 Langfuse 的可观测性数据，用于分析、微调和集成外部工具。
---

# 从 UI 导出数据

Langfuse 是[开源的](https://langfuse.com/open-source)，用 Langfuse 追踪的数据同样开放。你可以导出可观测性数据，用于分析、微调、模型训练或集成外部工具。

Langfuse 中的大多数表格支持批量导出。应用到表格上的所有筛选条件都会应用到导出结果。

前端自定义的列配置不会影响导出数据，始终导出所有列。

可用的导出格式：

- CSV
- JSON

_[视频：将观测导出为 CSV](https://static.langfuse.com/docs-videos/export-generations-csv.mp4)：追踪表格。搜索 name:draft-reply latency:>2 以筛选行，然后点击右上角的导出按钮 > 「As CSV」。提示条会确认导出已入队；「View exports」会打开 Project Settings > 「Exports」，其中已完成的 CSV 会显示为 Completed，并带有「Download」按钮。_

## 其他方式

你也可以通过以下方式导出数据：

- [Blob 存储](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage) - 按计划自动导出到云存储
- [SDK/API](https://langfuse.com/docs/api-and-data-platform/features/public-api) - 使用 Langfuse SDK 或 API 以编程方式访问
- [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api) - 查询聚合指标（成本、token 用量、评分），用于外部 BI 工具
