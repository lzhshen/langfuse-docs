---
title: "03 提示词管理"
description: "学员指南：03 提示词管理"
---

# 03 提示词管理

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境配置都请使用该仓库。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/03-prompt-management.md)

学员指南：[03 提示词管理](../learner/03-prompt-management.md)

## 讲师备注

- 核心教学点是「追踪到提示词」的闭环：每次 generation 都应关联到产生它的提示词版本。
- 优先演示界面操作路径，因为它映照了之后非工程同学编辑提示词的方式。
- 提示词发布之后，把本地的 `SYSTEM_PROMPT` 保留为容错兜底，而不再是唯一事实来源。

## 演示节奏

1. 创建一个文本提示词 `dad-it-support-agent`，并给它打上 `production` 标签。
2. 用 `LangfuseClient` 获取它。
3. 把硬编码的系统消息替换为获取到的文本，同时保留 `SYSTEM_PROMPT` 作为兜底。
4. 将 `langfusePrompt` 传入 `observeOpenAI`。
5. 打开一个 generation，展示 **Prompt** 徽标。

## 注意事项

- `.env` 与 Langfuse 之间的提示词名称或标签不一致。
- 学员忘记 SDK 默认获取的是 `production` 标签。
- **Prompt** 徽标证明的是建立了关联，而不是确实使用了它。仍在发送本地 `SYSTEM_PROMPT` 的对话记录会通过每一步验证，而界面上的提示词修改毫无作用：如果某次修改看起来没有生效，就去检查 generation 的输入。
