---
title: "05 构建评估数据集"
description: "学员指南：05 构建评估数据集"
---

# 05 构建评估数据集

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境配置都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/05-dataset.md)

学员指南：[05 构建评估数据集](../learner/05-dataset.md)

## 讲师备注

- 从目标讲起，而不是从条目讲起：先确定你想评估什么（对 Specs 来说，就是正确答案以及正确的回复/转交/追问行为），再挑选能覆盖它的用例。
- 指出 25 个条目中有 9 个来自 4.1 错误分析的追踪（`"source": "error-analysis"`），其中包括这类多轮会话：一个超出范围的问题出现在一次正常修复之后。另外 16 个覆盖错误分析没包含的用例，所以第 07 步的提示词也会在它当初并非据此编写的用例上接受检验。
- 代码路径刻意保持简单：把整理好的 JSON 写入 Langfuse，然后查看托管的数据集。
- 强调 `expectedOutput` 为什么有两个字段：`idealAnswer` 供 `correctness` 的 LLM-as-a-Judge 回调使用，`expectedBehavior`（`reply`、`defer_question` 或 `ask_follow_up`）供下一章的 `behavior_match` 回调使用。
- 把本章和监控联系起来：好的数据集条目往往来自令人意外的生产追踪。把一条错误分析的追踪和它对应的数据集条目并排展示。

## 演示节奏

1. 打开 `data/seed-dataset.json`，指出 `input`、`expectedOutput` 和 `metadata`，其中包括一个多轮条目。
2. 运行 `npm run dataset:seed`。
3. 在 Langfuse 中打开数据集列表和条目表格。

## 注意事项

- 学员会以为要做精确答案匹配。理想答案是给评估器用的参考资料，不是字符串相等目标。
- 如果对同一个项目反复运行预置脚本，会出现重复的数据集条目。
