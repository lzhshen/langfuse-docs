---
title: "01 基础应用"
description: "你可以通过修改 support-data.ts 文件中的手机规格来自定义你的体验。写入你爸爸的手机信息，意味着你会得到针对正确机型类型的回复。"
---

# 01 基础应用

> **工作坊源文件**
>
> 工作坊材料维护在公开仓库 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 中。可运行的应用、检查点分支和本地环境准备，都可以在这个仓库里找到。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/01-base-app.md)

> 你已经在 `00-setup` 中克隆了仓库并检出了工作坊应用。基础应用就在同一个检出的仓库里，所以这一章没有需要构建的内容，只需在 `02-tracing` 开始追踪之前先熟悉一下。

## 运行中的应用做什么

- 爸爸本人就是用户。Specs（agent）直接和他聊他的 iPhone。
- 一个 OpenAI tool-calling 循环。两个本地工具（`get_support_context`、`search_help_library`）。
- 系统提示词在本地由 `src/server/support-agent.ts` 渲染。还没有用到 Langfuse。

![Specs 如何处理一张工单：一个 agent、两个工具、一个模型，每一跳都是追踪中的一个观测。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/specs_illustration.png)

## 代码从哪里看起

- `src/client/App.tsx`：聊天 UI 和侧边面板
- `src/server/index.ts`：Express 路由
- `src/server/support-agent.ts`：你将在 `02-tracing` 中加埋点的 tool-calling 循环
- `src/server/tools.ts`：工具定义和 `executeTool(...)`
- `src/server/support-data.ts`：爸爸固定的上下文和指南库
- `src/server/support-agent.ts`：系统提示词模板

## 附加

你可以通过修改 support-data.ts 文件中的手机规格来自定义你的体验。写入你爸爸的手机信息，意味着你会得到针对正确机型类型的回复。

## 结束状态

你已经准备好开始 `02-tracing` 了。
