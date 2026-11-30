---
title: Agent 图
description: 用 Langfuse 的 agent 图视图可视化和分析复杂的 agent 工作流——它可以是聚合后的概览，也可以是展开的、按运行原样呈现的 DAG。
sidebarTitle: Agent 图
---

# Agent 图

Langfuse 中的 agent 图为复杂的 AI agent 工作流提供可视化呈现，帮助你理解和调试多步推理过程与 agent 之间的交互。

_带 agent 图视图的追踪示例（[公开链接](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/8ed12d68-353f-464f-bc62-720984c3b6a0)）_

_[视频：在聚合与展开两种 agent 图之间切换](https://static.langfuse.com/changelog-videos/2026-07-13-graph-view-modes.mp4)：一条 agent 追踪的追踪详情，「Graph」标签页位于 Tree 与 Timeline 旁边。在默认的 Aggregated 模式下，重复的步骤折叠成一个节点，例如「llm.chat (3/3)」；选中它即可查看它的观测。把开关切到 Expanded 可以看到运行实际发生的样子，点击某个工具调用节点，然后再切回 Aggregated。_

## 快速开始

追踪出现 agent 图有两种方式：

1. **从观测推断。** 追踪里存在任意观测类型的观测，且该类型不是 `span`、`event` 或 `generation`。Langfuse 随后会把这条追踪判断为 agentic，并根据观测的时序与嵌套关系自动推断出图。
2. **来自 LangGraph 集成。** 使用 LangGraph 集成时，图会自动显示。

**观测类型**：查看所有可用的[观测类型](https://langfuse.com/docs/observability/features/observation-types)以及如何设置它们。
**LangGraph**：关于如何把 LangGraph 与 Langfuse 原生集成来做 LLM agent 追踪的端到端示例，见 [LangGraph 集成指南](https://langfuse.com/integrations/frameworks/langgraph)。

## 视图模式：Aggregated 与 Expanded

同一条追踪可以用两种方式绘制。用图左上角的 **Aggregated / Expanded** 开关在两者之间切换；你的选择会在不同追踪之间被记住。

区别在于重复步骤如何处理——每个步骤名称对应一个节点，还是每次调用对应一个节点：

|           | **Aggregated**（默认）   | **Expanded**（“按运行原样”） |
| --------- | ------------------------ | ---------------------------- |
| 节点是……  | 一个**唯一的步骤名称**   | 一次**单独的调用**           |
| 重复调用  | 折叠进一个带计数器的节点 | 显示为各自独立的节点         |
| 循环 / 环 | 绘制成**环**（边回绕）   | **展开为无环图（DAG）**      |
| 读起来像  | agent 的整体*形状*       | 确切的*运行过程*，一步一步   |
| 最适合    | 一眼把握结构与复杂度     | 跟随或调试某一次具体执行     |

### Aggregated

**Aggregated** 视图是紧凑的概览。同名的步骤会合并成一个带计数器的节点——`retrieve_docs (3/3)` 表示该步骤运行了三次——而反复调用同一工具的循环会画成环，而不是一条长链。这样即使 agent 很繁忙也保持可读：你能看到有多少个*不同*的步骤，以及它们如何连接，而不必把每一次调用都铺在屏幕上。这是回答「这个 agent 做什么、有多复杂」最快的方式。

### Expanded

**Expanded** 视图展示**运行实际发生**的完整过程。每次调用都是自己的节点，因此三次 `litellm_request` 调用就是三个不同的节点，循环会按执行顺序展开成有向无环图。它更贴近字面，也更接近追踪树——当你想端到端跟随某一次运行，或精确定位某件事发生在哪里时，这就是合适的视图。追踪越大，这里自然会出现比聚合视图更多的节点。

两者都谈不上「正确」——它们回答的是不同的问题。想理解 agent 的结构就用 **Aggregated**，想逐步走完一次运行就用 **Expanded**。

## GitHub Discussions
