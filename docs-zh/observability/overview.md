---
title: "概述"
seoTitle: "LLM 可观测性与应用追踪（开源）"
description: "面向 LLM 应用的开源应用追踪与可观测性。捕获追踪，监控延迟，跟踪成本，并在 OpenAI、LangChain、LlamaIndex 等框架中排查问题。"
---

# AI 可观测性与应用追踪

生成式 AI 系统天生具有不确定性。因此，在没有可观测性工具的情况下调试应用更像是靠猜。实现全面的 AI 可观测性，你才能理解应用内部发生了什么，以及为什么会这样。它还为你的评估提供了真实的生产追踪作为运行样本，让你可以持续度量并改进系统。

这一切的核心是**应用追踪**，即记录每一次请求的结构化日志，捕获发送的确切提示词、模型的响应、token 用量、延迟，以及其间涉及的任何工具或检索步骤。

下面是 Langfuse UI 中的一个追踪示例：

![Langfuse UI 中的追踪示例，展示了多步骤 agent 工作流中的嵌套观测、时序、输入、输出与元数据。](https://langfuse.com/images/docs/tracing-overview.png)

[**观看这段演示**](https://langfuse.com/watch-demo)，了解 Langfuse 可观测性以及如何将它集成到你的应用中。

## 快速开始

先[配置你的第一个追踪](https://langfuse.com/docs/observability/get-started)，再对照我们的
[最佳实践指南](https://langfuse.com/docs/observability/best-practices)，这样你就为成功打好了基础。如果你刚接触 AI 可观测性，也可以看看[核心概念](https://langfuse.com/docs/observability/data-model)。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

## 使用你的追踪

追踪数据进来之后，下一步是理解它们，并用你学到的东西改进你的 agent。阅读 [Langfuse Academy 中的监控章节](https://langfuse.com/academy/monitoring)，学习如何充分利用你的追踪。

如果需要针对具体功能的实现指导，可以从下面这些最常见的功能开始：

- 跟踪[模型用量与成本](https://langfuse.com/docs/observability/features/token-and-cost-tracking)
- 用[评分](https://langfuse.com/docs/evaluation/scores/overview)监控应用质量
- 用 [Topics](https://langfuse.com/docs/observability/features/topics) 发现反复出现的目的、结果与问题
- 在[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)中分析成本、延迟、调用量与质量
- 通过[告警](https://langfuse.com/docs/observability/features/alerts)在指标越过阈值时收到通知

侧边栏的[功能章节](#使用你的追踪)列出了可观测性的全部功能。

## 常见问题（FAQ）

### 可观测性与追踪有什么区别？

**可观测性**是从系统输出理解其内部状态的更广泛能力，涵盖追踪、指标和日志。**追踪**是一种具体的可观测性技术，记录请求流经系统的过程，保留操作之间的因果关系。在 LLM 应用的语境下，追踪是最重要的可观测性工具，因为它捕获每次请求的完整上下文，包括提示词、响应、工具调用及其相互关系。

### 什么是应用追踪？

应用追踪记录请求流经你的系统时的完整生命周期。每一条追踪会捕获所有操作，包括 LLM 调用、检索步骤、工具执行和自定义逻辑，以及它们的时序、输入、输出和元数据。这样你就能完整看到每次请求期间发生了什么，从而支持调试、性能优化和质量监控。

### Langfuse 与其他追踪方案相比如何？

Langfuse 专为 LLM 应用打造，因此它原生理解 LLM 特有的概念，例如 token 用量、模型参数、提示词与补全对，以及评估评分。与通用 APM 工具不同，Langfuse 提供面向 AI 工程的功能：[LLM-as-a-Judge 评估](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)、[提示词管理](https://langfuse.com/docs/prompt-management/overview)、[实验与数据集](https://langfuse.com/docs/evaluation/experiments/datasets) 以及[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)。它也是[开源的](https://langfuse.com/self-hosting)，可以自托管。

### Langfuse 会给应用增加延迟吗？

不会。Langfuse SDK 在后台异步发送追踪数据。追踪事件在本地排队并批量发送，因此应用的响应时间不受影响。详见[排队与批量发送](https://langfuse.com/docs/observability/features/queuing-batching)。

[继续提问](https://langfuse.com/docs/ask-ai)
