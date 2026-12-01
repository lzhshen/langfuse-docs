---
title: "07 评估一次改动"
description: "学员指南：07 评估一次改动"
---

# 07 评估一次改动

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。运行应用、检查点分支和本地环境准备请使用该仓库。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/07-evaluation.md)

学员指南：[07 评估一次改动](../learner/07-evaluation.md)

## 讲师备注

- 让学员在改动任何东西之前先检查第 1 次运行。改动应当回应证据，而不是凭感觉。
- 06 的第 1 次运行是针对生产提示词的基线实验。拿来对照的是 4.1 错误分析末尾那个更具体的提示词，用 `WORKSHOP_PROMPT_VARIANT=error-analysis npm run prompt:publish` 发布，或者在 UI 中作为新版本粘贴。这样就把监控中发现的失败类别与测量结果连接起来。
- 预期大致是 `behavior_match` 0.68–0.72 → 1.00，`correctness` 0.68 → 0.84。基线会回答超出范围的问题，包括对话中途中出现的那些问题（说完蓝牙后问意面，说完 Wi-Fi 后问笔记本电脑），也会在没有追问的情况下回答含糊的条目。答案还会变短，但这里没有指标衡量这一点：挑几条并排读一读。
- 刻意让迭代保持小：一个提示词版本、一次重跑、一次对比。
- 强调回归。最有用的对比往往是有变差的那一条。
- 提醒学员，两个实验的评分都来自 `scripts/run-dataset.ts` 里的 `runExperiment` 回调，所以缺少评分通常意味着脚本遇到了 OpenAI/Langfuse 错误：先检查终端输出。

## 演示节奏

1. 读取第一次运行中得分低的条目。
2. 把错误分析提示词发布为新版本，并提升到 `production`。
3. 再次运行 `npm run dataset:run`。
4. 并排对比两次运行，判断这次改动是否值得发布。

## 注意事项

- 学员同时改模型和提示词，导致对比难以解释。
- 学员在 UI 里改了提示词，却忘了需要保存一个新版本并提升到应用读取的那个提示词标签。
