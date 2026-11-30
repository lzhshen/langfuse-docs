---
title: Agentic 提示词管理
sidebarTitle: Agent 接入
description: 让 AI agent 通过 Agent Skill、CLI 或 MCP server 检索、创建、迁移和更新 Langfuse 提示词。
---

# Agentic 提示词管理

AI agent 在编辑应用代码的同时，可以操作你的 Langfuse 提示词库。agent 访问你的数据有多种方式：

## 选择接入方式

| Agent 能力                          | 推荐的接入方式                                                                                                                                                                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 能安装工具并运行 shell 命令         | 安装 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)。它会教 agent 掌握 Langfuse 工作流，并使用 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) 查询和更新项目数据。 |
| 不能安装工具或运行 shell 命令       | 连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server)，把 Langfuse 操作暴露为工具和[内置 skill](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)。                |
| 作为脚本或 CI/CD 流水线的一部分运行 | 直接使用 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli)，或调用 [Public API](https://langfuse.com/docs/api-and-data-platform/features/public-api)。                                                              |

## 示例工作流

让你的 agent 去做：

- 把代码库中硬编码的提示词迁移到 Langfuse
- 取回一个提示词，并对比它的最新版本
- 创建一个新的文本或聊天提示词版本
- 通过更新部署标签，把一个测试过的提示词版本提升为正式版本

## 跨 Langfuse 使用

agent 还可以在 Langfuse 中[调查生产环境的行为](https://langfuse.com/docs/observability/features/agentic-access)，并[运行评估工作流](https://langfuse.com/docs/evaluation/more/agentic-access)。

## 相关指南与博客文章

- [用 Agent Skills 自动改进提示词](https://langfuse.com/blog/2026-02-16-prompt-improvement-claude-skills) — 使用 Langfuse skill 分析追踪反馈，并迭代改进你的提示词。
- [在你的 coding agent 中使用 Headless Langfuse](https://langfuse.com/guides/videos/headless-langfuse) — 为一个应用埋点，分析追踪，构建数据集，并在不离开 coding agent 的情况下运行评估。
