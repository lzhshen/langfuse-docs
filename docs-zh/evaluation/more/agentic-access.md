---
title: Agentic 接入
sidebarTitle: Agent 接入
description: 让 AI agent 通过 Agent Skill、CLI 或 MCP server 使用评分、数据集、实验、评估器和标注队列。
---

# 评估的 Agentic 接入

AI agent 可以帮你调查质量问题，并操作 Langfuse 中的评估工作流。agent 访问你的数据有多种方式：

## 选择接入方式

| Agent 能力                          | 推荐的接入方式                                                                                                                                                                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 能安装工具并运行 shell 命令         | 安装 [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)。它会教 agent 掌握 Langfuse 工作流，并使用 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli) 查询和更新项目数据。 |
| 不能安装工具或运行 shell 命令       | 连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server)，把 Langfuse 操作暴露为工具和[内置 skill](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills)。                |
| 作为脚本或 CI/CD 流水线的一部分运行 | 直接使用 [Langfuse CLI](https://langfuse.com/docs/api-and-data-platform/features/cli)，或调用 [Public API](https://langfuse.com/docs/api-and-data-platform/features/public-api)。                                                              |

测试应用时，先看[用数据集评估](https://langfuse.com/docs/evaluation/get-started/offline)，然后[对比实验](https://langfuse.com/docs/evaluation/experiments/compare-experiments)，并[添加 CI 门禁](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd)。这些示例在 Python 或 TypeScript 中复用应用函数和评判器。

## 示例工作流

让你的 agent 去做：

- 找出评分偏低的观测，把有代表性的示例加入数据集
- 创建或更新评分配置，并记录评分
- 审查实验结果，找出回归
- 设置评估器和评估规则
- 创建并管理用于人工审核的标注队列

## 跨 Langfuse 使用

agent 还可以在 Langfuse 中[调查生产环境的行为](https://langfuse.com/docs/observability/features/agentic-access)，并[管理提示词](https://langfuse.com/docs/prompt-management/features/agentic-access)。

## 相关指南与博客文章

- [用 Langfuse skill 校准 LLM-as-a-judge](https://langfuse.com/guides/llm-as-a-judge-calibration-skill) — 借助 agent 引导的工作流，把评估器与人工标签做对比，并改进它的提示词。
- [评估 AI Agent Skill](https://langfuse.com/blog/2026-02-26-evaluate-ai-agent-skills) — 了解如何用 Langfuse 数据集、追踪和 agent SDK 迭代评估并改进一个 skill。
- [在你的 coding agent 中使用 Headless Langfuse](https://langfuse.com/guides/videos/headless-langfuse) — 分析生产追踪，构建数据集，并在不离开 coding agent 的情况下配置评估。
