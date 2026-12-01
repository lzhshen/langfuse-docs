---
title: 概述
seoTitle: "开源 LLM API 与数据平台"
description: Langfuse 在设计上追求可扩展与灵活。使用 Langfuse 的团队在它之上构建了各种工作流与定制化。这一切由我们的开放数据平台支撑。
---

# API 与数据平台

**Langfuse 在设计上追求开放、可扩展与灵活**（见[为什么选择 Langfuse？](https://langfuse.com/why)）。使用 Langfuse 的团队在它之上构建了各种工作流与定制化。这一切由我们的开放数据平台支撑。

示例场景：

- 基于 Langfuse 中记录的 LLM 成本进行计费
- 将在线评估结果上报到外部仪表盘
- 基于追踪的原始导出做微调
- 将 LLM 评估与数据仓库中观察到的用户行为做关联

## 从这里开始

```mermaid
graph LR
    LF["Langfuse<br/><br/>• Traces<br/>• Prompts<br/>• Scores<br/>•Experiments<br/>•Evaluators"]

    LF --> API["Public API"]
    LF --> Dash["In-app Dashboards"]
    LF --> Metrics["Metrics API v2"]
    LF --> Observations["Observations API v2"]
    LF --> Export["Exports to S3 / DWH"]
```

根据你想构建的内容选择数据访问路径：

| Goal                                                          | Recommended path                                                                                                                         |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 在终端或编码 agent 中使用 Langfuse                            | [CLI](features/cli.md)                                                                                                                   |
| 接入无法执行 shell 命令的 AI 工具                             | [MCP Server](features/mcp-server.md)                                                                                                     |
| 在 Langfuse UI 中浏览项目数据并执行操作                       | [Halo](features/halo.md)                                                                                                                 |
| 查询聚合的成本、用量、延迟、数据量或评分指标                  | [Metrics API v2](../metrics/features/metrics-api.md#metrics-api-v2)                                                                      |
| 获取实验运行、实验条目与评估评分                              | [Experiments API](features/public-api.md#experiments-api)                                                                                |
| 获取行级[观测](../observability/data-model.md#观测追踪与会话) | [Observations API v2](features/public-api.md#observations-api-v2)                                                                        |
| 在 Python 或 JS/TS 中调用 API                                 | [通过 SDK 查询](features/query-via-sdk.md)                                                                                               |
| 按计划导出大量数据                                            | [Blob Storage 导出](features/export-to-blob-storage.md)                                                                                  |
| 下载一次性的筛选导出                                          | [从 UI 导出](features/export-from-ui.md)                                                                                                 |
| 管理提示词、数据集、项目与其他资源                            | [Public API](features/public-api.md)                                                                                                     |
| 从机器可读的规格生成客户端或查看 schema                       | [OpenAPI 规格](https://cloud.langfuse.com/generated/api/openapi.yml)（自托管 v4.36.0+：`/api/openapi.yaml`，交互式参考位于 `/api/docs`） |

## 功能

- [Langfuse for Agents](https://langfuse.com/agents)
- [CLI](features/cli.md)
- [MCP Server](features/mcp-server.md)
- [Halo](features/halo.md)
- [Public API](features/public-api.md)
- [通过 SDK 查询](features/query-via-sdk.md)
- [Observations API](features/public-api.md#observations-api-v2)
- [Experiments API](features/public-api.md#experiments-api)
- [Metrics API](../metrics/features/metrics-api.md)
- [从 UI 导出](features/export-from-ui.md)
- [导出到 Blob Storage](features/export-to-blob-storage.md)
- [导出到 PostHog](https://langfuse.com/integrations/analytics/posthog)
- [导出到 Mixpanel](https://langfuse.com/integrations/analytics/mixpanel)
