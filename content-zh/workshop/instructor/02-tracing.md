---
title: "02 追踪"
description: "学员指南：02 追踪"
---

# 02 追踪

> **工作坊源文件**
>
> 工作坊材料维护在公开仓库 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 中。可运行的 app、检查点分支和本地环境准备都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/02-tracing.md)

学员指南：[02 追踪](../learner/02-tracing.md)

## 讲师备注

- 分三层讲解这一推进过程：先是 OpenAI generation，再是一个 agent 根节点，然后是工具观测。
- 代码改动保持小范围、局部化。关键在于说明 Langfuse 是包裹应用已有的边界，而不要求重写架构。
- 用户/会话传播部分现场可以跳过，但后续检查点都会包含它，这样后面几章才有可用的归属信息。

## 演示节奏

1. 添加 `LangfuseSpanProcessor` 和 `observeOpenAI`，跑一轮对话，展示各自独立的 generation 追踪。
2. 用 `observe(...)` 包裹 `runSupportConversationInner`，再跑一次，展示嵌套的 generation。
3. 包裹两个本地工具辅助函数，再跑一次，展示完整的树。

## 注意事项

- 执行完 Step 2 之后，`dad-it-support-chat-turn` 周围偶尔会出现空白的父容器。先刷新一次，再判断是不是代码 bug；如果每轮都这样，检查除课程里那个单独的 `observe(...)` 之外，是不是还误加了额外的追踪包裹。
- 有学员把 OpenAI 客户端包进单独的工厂函数。工作坊刻意保持内联写法。
- 有学员把 Step 3 的代码块粘到现有 `executeTool` 上方，而不是替换它。服务器会以 `Multiple exports with the same name "executeTool"` 退出；多出来的那份副本在 `tools.ts` 更靠下的位置。
- `index.ts` 里漏了关闭时的 flush；没有它，追踪可能延迟到达。命名的 SDK 变量放在文件靠前的位置；flush 那几行放进靠近底部的现有 `shutdown()` 里，不要在 SDK 启动旁边新建函数。
