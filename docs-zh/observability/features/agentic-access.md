---
title: Agentic 接入
sidebarTitle: Agent 接入
description: 让 AI agent 通过 Agent Skill、CLI 或 MCP server 调查观测、查询指标，并使用你在 Langfuse 中的可观测性数据。
---

# 观测数据的 Agentic 接入

AI agent 可以直接在 Langfuse 中调查生产环境的行为。agent 访问你的数据有多种方式：

## 选择接入方式

| Agent 能力                          | 推荐的接入方式                                                                                                                                                                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 能安装工具并运行 shell 命令         | 安装 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)。它会教 agent 掌握 Langfuse 工作流，并使用 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) 查询和更新项目数据。 |
| 不能安装工具或运行 shell 命令       | 连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server)，把 Langfuse 操作暴露为工具和[内置 skill](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)。                |
| 作为脚本或 CI/CD 流水线的一部分运行 | 直接使用 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli)，或调用 [Public API](https://langfuse.com/docs/api-and-data-platform/features/public-api)。                                                              |

## 示例工作流

让你的 agent 去做：

- 找出特定环境中出错或延迟偏高的观测
- 对比不同模型和版本之间的 token 用量、成本或延迟
- 列出最常见的 [Issues 主题](https://langfuse.com/docs/observability/features/topics#api)，并查看其中一个主题下的追踪
- 添加评论或评分，记录一次调查的结果

## 跨 Langfuse 使用

agent 还可以在 Langfuse 中[管理提示词](https://langfuse.com/docs/prompt-management/features/agentic-access)，并[运行评估工作流](https://langfuse.com/docs/evaluation/more/agentic-access)。

## 相关指南与博客文章

- [在你的 coding agent 中使用 Headless Langfuse](https://langfuse.com/guides/videos/headless-langfuse) — 为一个应用埋点，分析生产追踪，构建数据集，并在不离开 coding agent 的情况下运行评估。
- [我们如何用 agent 审查生产基础设施](https://langfuse.com/blog/2026-06-05-agentic-setup-for-operational-work) — 了解仓库自带的技能、MCP server 和可查询的生产数据如何支撑定期的工程审查。
