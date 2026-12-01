---
title: "08 总结"
description: "你已经在一个小应用上走完了一遍循环。本章的目的是让你带走一套可以复用到自己代码库上的流程：先追踪，再监控，再把你发现的问题..."
---

# 08 总结

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境准备都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/08-wrap-up.md)

## 为什么要闭合这个循环

你已经在一个小应用上走完了一遍循环。这一章的目的是让你带走一套可以复用到自己代码库上的流程：先追踪，再监控，然后把发现的问题变成数据集，最后在发布下一次改动之前做实验和评估。工作坊是这个循环的动手版本，文档和 Academy 则是同样这些步骤的参考材料与概念版本。

配套材料：

- 文档：[Langfuse 概览](https://langfuse.com/docs)
- Academy：[The AI Engineering Loop](https://langfuse.com/academy/ai-engineering-loop)
  - [追踪](https://langfuse.com/academy/tracing)
  - [监控](https://langfuse.com/academy/monitoring)
    - [错误分析](https://langfuse.com/academy/monitoring/error-analysis)
    - [捕获信号](https://langfuse.com/academy/monitoring/capturing-signals)
  - [数据集](https://langfuse.com/academy/datasets)
  - [实验](https://langfuse.com/academy/experiments)
  - [评估](https://langfuse.com/academy/evaluate)

## 起点

```bash
git checkout checkpoint/08-wrap-up
```

## 你现在应该能做到的事

- 端到端地追踪一个 LLM 应用，并把结果当作调试界面来读。
- 把提示词和追踪连接起来，让提示词的改动在下一次追踪上有可衡量的效果。
- 从一堆生产追踪里看出门道：读失败案例、查看主题与问题，并自动检测分歧和全大写的挫败情绪。
- 决定你想评估什么，并从错误分析和必须能跑通的用例中构建评估数据集。
- 对同一套 agent 代码运行实验，不需要另写一份并行的实现。
- 改动之后对比多次运行，决定哪个方案更好：既看评分，也看单条输出。

## 更大的图景

在这个工作坊里，Langfuse 是一个*共享界面*，而不只是可观测性工具：

- 理解行为：每一次交互都可以被检视
- 收集有代表性的样例：用生产数据预置数据集
- 对比改动：每一次提示词或代码改动都有基线
- 持续改进系统：循环最终回到自身

## 如何在自己的应用上实践

回到自己的代码库时，按这个顺序来做：

1. **安装 [Langfuse skill](https://github.com/langfuse/skills) 和 [Langfuse CLI](../../docs/api-and-data-platform/features/cli.md)。** 把项目密钥放在应用本地的 `.env` 里。CLI 和 SDK 使用的是同一套密钥。

   ```dotenv
   LANGFUSE_PUBLIC_KEY=pk-lf-...
   LANGFUSE_SECRET_KEY=sk-lf-...
   LANGFUSE_BASE_URL=https://cloud.langfuse.com
   ```

   ```bash
   npx skills add langfuse/skills --skill "langfuse"
   npm install -g langfuse-cli
   ```

2. **让你的编码 agent 用这个 skill 给你的应用加上追踪。** 从最小的那个用到 LLM 的界面开始，先拿到一条追踪，再做别的事情。

3. **让你的应用跑一些真实的用例**，这样你才有追踪可以拿来做错误分析。

4. **构建你的第一个评估数据集。** 先决定你想评估什么，然后用错误分析里的追踪和应用必须能处理的用例把它填满。

5. **衡量并迭代**你的系统质量。每次只改一件事，重新运行，然后对比。
