---
title: "06 实验"
description: "学员指南：06 实验"
---

# 06 实验

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、各个检查点分支与本地环境准备都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/06-experiments.md)

学员指南：[06 实验](../learner/06-experiments.md)

## 讲师备注

- 核心思路是复用：实验运行器调用的 `runSupportConversation(...)` 与 Web 应用是同一个。
- 解释这些评估器为什么与监控章节的评估器不同：生产流量没有参考答案，所以 [4.3 捕获信号](../learner/04-monitoring/capturing-signals.md) 使用的是只读会话内容的评判模型（用户不认同、全大写）。而数据集有预期输出，因此 `behavior_match` 与 `correctness` 各自与 `expectedOutput` 中的某个字段做比较。
- 把两个评估器对应到 05 中的两个目标：`behavior_match`（Decisions API 标签加精确匹配）检查行为是否正确，并显示一次改动是否修好了它针对的问题；`correctness`（LLM-as-a-Judge）检查答案是否正确，是能发现「修复让答案变差」的回归检查。两者都是挂在 `runExperiment` 上的 **callback**。
- 把这套评估器定位为起点：每个目标配最简单的检查。并不是每个错误分析类别都有离线评估器（这里没有冒充他人和冗长回复的检查），随着错误分析暴露出值得跟踪的失败，这套评估器应当扩充。如果学员问起，长度上的词数检查是最显然的下一个。
- 指出 `scripts/run-dataset.ts` 中的语义等价评判提示词：预期输出是事实来源；改述可以通过；缺失关键含义则失败。
- 说明本章为什么不把 Langfuse Platform 评估器作为主路径：配置一个 Platform 评估器需要有现成的实验数据来预览映射，这会卡住干净的首轮运行。
- correctness 评判模型使用学员自己的 `OPENAI_API_KEY` / `OPENAI_MODEL`。`behavior_match` 使用同一把 API 密钥加 `gpt-6-luna` 调用 Decisions API。这里**不需要**第 04 章的 Langfuse 默认评估器模型。
- 强调 `npm run dataset:run` 结束时，控制台摘要里应当同时出现这两个评分。
- 工作坊中把并发保持为 1，这样追踪和最终运行摘要都容易看懂。
- 运行数据集之前，确认 OpenAI 与 Langfuse 两套凭证都指向活跃项目。运行器可能在跳过所有条目后仍以退出码 0 结束，所以一定要检查控制台是否打印了实验结果，而不只是 SDK 报错。
- 只有时间充裕时才做的可选加分项：展示在首轮运行存在之后，Platform 评估器依然可以作用于实验观测。

## 演示节奏

1. 快速浏览 `scripts/run-dataset.ts` 里编号的各个小节。
2. 指出 `evaluators` 数组中的两个 callback 评估器。
3. 运行 `npm run dataset:run`。
4. 打开运行表格、逐条追踪和图表视图：两个评分此时都应已存在。
5. （可选）提到 Platform 评估器 / **Check Correctness** 作为后续插件，等实验数据存在之后再加。

## 注意事项

- 学员会在首轮运行之前就想在界面上配置 **Check Correctness**。把他们引导回脚本里的 callback；平台配置只是加分项。
- 理想答案是按第 07 步提示词所要求的形态写的，但只包含真正要紧的步骤。通用的语义等价评判模型把每个细节都当成必需项（Face ID 少了「或密码」，拒绝时没点名主题，澄清问题给了不同的例子），所以评判提示词里加了一小段「What Is Material For This Support Agent」。没有这段的话，两个提示词的 `correctness` 都在 0.6 左右。可以用这个作为现场示例，说明如何用自己标注的答案检查评判模型。
- 不要把 `expectedBehavior` 当作 correctness 的参照。那个字段属于 `behavior_match`；correctness 使用 `idealAnswer`。
- 预计首轮运行大约是 `behavior_match` 0.68–0.72、`correctness` 0.68。当前提示词会让 Dad 去处理这些超出范围的请求，而不是推辞掉，包括对话中途到来的那些请求，并且很少对含糊条目追问。这个差距正是第 07 步要修的内容。
- 缺少 `behavior_match` 通常意味着 Decisions 调用失败，例如 OpenAI 密钥无权访问 `gpt-6-luna`。检查终端报错。
- `401 The project you are requesting has been archived` 之后紧接 `No experiment results to display`，意味着这把 OpenAI 密钥属于已归档的项目。在本地把 `OPENAI_API_KEY` 换成活跃项目的密钥，然后重新运行。
- 控制台缺少 `correctness` 通常意味着评判模型调用失败（key 无效、模型不对或 JSON 解析失败）。检查终端报错，而不是反复刷新 Langfuse 去看有没有待处理的平台评分。
