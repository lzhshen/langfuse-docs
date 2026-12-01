---
title: "00 环境准备"
description: "学员指南：00 环境准备"
---

# 00 环境准备

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。请使用该仓库获取可运行的应用、检查点分支和本地环境配置。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/00-setup.md)

学员指南：[00 环境准备](../learner/00-setup.md)

## 讲师备注

- 推荐使用 **Langfuse Cloud**，而非自托管。要支持自托管环境，就得让工作坊适配太多 Langfuse 版本。本工作坊也不是教你如何自托管 Langfuse，而是讲当前功能的最新形态。
- 确认每位学员都能看到 Halo。新组织默认开启 **AI Features**，除非有人主动关闭。如果处于关闭状态，只有 owner 或 admin 能在 **Organization Settings → General → AI Features** 下重新开启，所以使用公司组织的学员可能需要在课前请这些人先操作。
- 用 `checkpoint/00-setup` 作为稳定的基础应用检出点。它应当等同于 `checkpoint/01-base-app`，而不是完整的参考应用。
- `main` 包含完整的参考实现，但学员应使用检查点，让环境准备和基础应用导览共享同一个起始状态。
- 让学员确认 UI 能在 `127.0.0.1:3333` 加载，并确认点击建议 chip 发起的一轮对话能返回真实回答。
- 告诉学员让 `npm run dev` 保持运行：Vite 会热重载客户端，API watcher 会在服务端代码或 `.env` 发生变化时重启。每次编辑后不必停掉再启动。
- 强调 EU 区域的 Langfuse host 取值：`LANGFUSE_BASE_URL=https://cloud.langfuse.com`。
- Node 服务端和辅助脚本加载仓库的 `.env` 时启用了覆盖，所以其他本地项目导出的 `LANGFUSE_*`、`OPENAI_*` 或 `DATASET_NAME` 旧值不会生效。需要切换密钥或项目时，让学员改 `.env`。
- 不要在这里提前讲 **Project Settings → LLM Connections**。学员会在 [4.2 检测主题与问题](../learner/04-monitoring/topics.md) 一节添加 OpenAI 连接。[4.3 捕获信号](../learner/04-monitoring/capturing-signals.md) 一节会复用该连接，并在创建分歧评判模型时选择 **5.6 Luna**。跳过主题检测的人，需要在捕获信号一节的开头添加该连接。
- 密钥处理要讲清楚：真实 API 密钥只写进 `.env` 或 Langfuse 的 secret 字段，绝不写进共享的对话记录、笔记或聊天。
- 成功完成一轮对话后，让学员切换到 `checkpoint/02-tracing` 开始第一个构建步骤。

## 注意事项

- 缺少 `.env` 取值。应用可能照常渲染，但模型调用会失败。
- Node 版本低于 `^20.19.0 || >=22.12.0`。值得在所有人跑 `npm install` 之前，在开课前全场跑一次 `node -v`，因为 npm 会静默跳过 Vite 的可选原生二进制，问题只在之后 `npm run dev` 里暴露。事后升级的学员需要 `npm ci`，而不只是重启。
- 学员改的是 shell 导出变量而不是 `.env`。工作坊有意把 `.env` 当作 Node 侧的唯一事实来源。
- 有人以为初始环境准备阶段就要配好评估器。在 Langfuse 侧的 LLM 连接还不存在时，应用也能正常运行并正确追踪。
- 有人想用公司或本地自托管的 Langfuse 实例。请引导他们改用 Cloud，这样界面和功能才与课程一致。
- 组织关闭了 AI Features，导致看不到 Halo，或筛选器里没有 Ask AI。
- 有人以为 `checkpoint/00-setup` 或 `checkpoint/01-base-app` 上有追踪。两者都有意不做追踪，只有完成 `02-tracing` 的修改后才开始追踪。
- 有人停留在 `main` 上做追踪。`main` 已经是完工的参考实现。
