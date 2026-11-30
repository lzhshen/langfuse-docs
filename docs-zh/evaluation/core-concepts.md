---
title: 概念
seoTitle: LLM 评估概念
description: 了解 Langfuse 中 LLM 评估背后的基础概念：评分、评估方法、数据集与实验。
---

# 核心概念

本页深入讲解评估的各个概念，以及 Langfuse 中可用的能力。

如果你还在决定*要衡量什么*，[Langfuse Academy 中的「选择评估对象」](https://langfuse.com/academy/evaluate/choosing-what-to-evaluate)会讲解如何把观测到的失败转化为一小组指标，[「编写好的评估器」](https://langfuse.com/academy/evaluate/writing-evaluators)则讲解如何让这些检查值得信任。

准备好开始了吗？

- 用评估器和规则[为线上生产追踪打分](https://langfuse.com/docs/evaluation/get-started/online)
- [创建数据集](https://langfuse.com/docs/evaluation/experiments/datasets)，持续衡量 LLM 应用的性能
- [运行实验](https://langfuse.com/docs/evaluation/core-concepts#experiments)，总体了解应用的运行情况
- [配置 LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)，评估线上追踪
- [使用决策模型](https://langfuse.com/docs/evaluation/evaluation-methods/decision-models)，获得带类型的判定结果
- [创建代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)，做确定性检查

## 评估循环

LLM 应用通常有一个持续的[测试与监控循环](https://langfuse.com/academy/ai-engineering-loop)。

**[离线评估](https://langfuse.com/academy/evaluate)让你在部署前用固定数据集测试应用。** 你让新的提示词或模型跑测试用例，查看[评分](#评分)，反复迭代直到结果满意，然后部署改动。在 Langfuse 中，你可以通过运行[实验](https://langfuse.com/docs/evaluation/core-concepts#experiments)来完成这件事。

**[在线评估](https://langfuse.com/academy/monitoring)为线上追踪打分，捕捉真实流量中的问题。** 当你发现数据集没有覆盖的边界情况时，把它们加回数据集，让以后的实验能捕捉到。

AI 工程循环：

- [追踪](https://langfuse.com/academy/tracing)：追踪、会话、agent、提示词
- [监控](https://langfuse.com/academy/monitoring)：仪表盘、LLM-as-judge、反馈
- [构建数据集](https://langfuse.com/academy/datasets)：数据集、把功能当作测试
- [实验](https://langfuse.com/academy/experiments)：提示词、模型、代码变体
- [评估](https://langfuse.com/academy/evaluate)：评判器、自定义评估、标注

在生产环境中，对应用做追踪和监控，并直接针对监控暴露出的问题迭代。在开发阶段，构建数据集，然后实验和评估，不断迭代直到某个改动足够好。部署它，循环又会在新的追踪上重新开始。

> **以下是一个示例工作流**，用于构建客服聊天机器人
>
> 1. 你更新提示词，让回复不那么正式。
> 2. 部署前，你运行一个**实验**：用客户问题数据集测试新提示词（**离线评估**）。
> 3. 你查看评分和输出。语气改善了，但回复变长，有些还漏掉了重要链接。
> 4. 你改进提示词，再运行一次实验。
> 5. 结果现在看起来不错。你把新提示词部署到生产环境。
> 6. 你用**在线评估**监控，捕捉新的边界情况。
> 7. 你发现一位客户用法语提问，但机器人用英语回复。
> 8. 你把这个法语问题加进数据集，让以后的实验能捕捉到该问题。
> 9. 你更新提示词以支持法语回复，再运行一次实验。
>
> 随着时间推移，你的数据集会从几个示例成长为一组多样、有代表性的真实测试用例。

## 评分

[评分](https://langfuse.com/docs/evaluation/scores/overview)是 Langfuse 存储评估结果的通用数据对象。每当你需要给 LLM 输出一个质量判断时，无论是人工标注、LLM 评判器、程序化检查还是最终用户反馈，结果都会存成一条评分。

评分可以挂到追踪、观测、会话或数据集实验上。每条评分都有**名称**、**值**和**数据类型**（`NUMERIC`、`CATEGORICAL`、`BOOLEAN` 或 `TEXT`）。了解[评分类型](https://langfuse.com/docs/evaluation/scores/overview#score-types)、[如何创建评分](https://langfuse.com/docs/evaluation/scores/overview#how-to-create-scores)和[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics)，详见专门的[评分](https://langfuse.com/docs/evaluation/scores/overview)页面。

## 评估方法

评估方法是给追踪、观测、会话或数据集实验打分的函数。你可以使用多种评估方法添加[评分](#评分)。

| 方法                                                                                            | 作用                                                   | 适用场景                                        |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)        | 用 LLM 按自定义标准评估输出                            | 大规模主观评估（语气、准确性、有用性）          |
| [决策模型评估器](https://langfuse.com/docs/evaluation/evaluation-methods/decision-models)       | 按类型提问并得到结构化答案                             | 大批量的类型化判定（分类、评分档位、是/否标记） |
| [代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)           | 运行自定义 Python 或 TypeScript 逻辑，为观测或实验打分 | 确定性检查、结构化输出校验、自定义业务规则      |
| [通过 UI 添加评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)       | 在 Langfuse UI 中直接为追踪手动添加评分                | 快速质量抽查、查看单条追踪                      |
| [标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)           | 可自定义队列的结构化人工审核流程                       | 构建标准答案、系统性标注、团队协作              |
| [通过 API/SDK 添加评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) | 通过 Langfuse API 或 SDK 以编程方式添加评分            | 自定义评估流水线、确定性检查、自动化工作流      |

配置新的评估方法时，你可以用[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics)分析或快速核对产出的评分。

## 在线评估

做在线评估时，创建规则来匹配新进入的生产观测。规则会触发挂载的评估器，由它们给这些观测打分。这有助于你捕捉真实流量中的问题。

按照[评估生产流量](https://langfuse.com/docs/evaluation/get-started/online)的说明，在 UI 中创建评估器并挂载规则。

### 评估器与规则

评估器定义 Langfuse 如何给数据打分。规则定义 Langfuse 给哪些新进入的观测打分。

<table>
  <thead>
    <tr>
      <th>内容</th>
      <th>用途</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>评估器</td>
      <td>
        <ul>
          <li>
            [批量评估](#批量评估)：为选定的历史观测打分。
          </li>
          <li>
            [在线评估](#在线评估)：把它挂到规则上，为新进入的生产观测打分。
          </li>
          <li>
            [提示词实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)：为实验运行打分。
          </li>
        </ul>
      </td>
    </tr>
    <tr>
      <td>规则</td>
      <td>你需要用过滤器和采样率筛出新进入的观测，再对它们触发一个或多个评估器。</td>
    </tr>
  </tbody>
</table>

同一个评估器可以跨规则复用。对 LLM-as-a-Judge，Langfuse 会用匹配该规则的观测校验评估器的默认变量映射。当数据形状不同时，针对具体的评估器与规则组合覆盖该映射。

### 对历史观测运行评估器

保存评估器时，启用**同时对过往观测运行**，为匹配该规则的已有观测打分。选择预设或最长达六个月的自定义时间范围，最多评估 25,000 条观测。开始评估前先查看预估的 LLM 成本。

如果只想对从追踪表格中选出的观测做一次性评估，改用[批量评估](#批量评估)。

### 监控评估器结果

用[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)持续跟踪评分和应用表现。要在评估器的评分或成本越过阈值时收到通知，打开该评估器并点击**添加告警**。

你可以创建以下预填好的告警：

- **评分阈值：** 数值型和布尔型输出默认使用一天内的平均评分。分类型输出使用一天内的评分数量。对代码评估器，Langfuse 使用第一个声明的数值型、布尔型或分类型评分输出。当第一个输出是文本评分时，该快捷方式不可用。
- **成本阈值：** 仅适用于单个 LLM-as-a-Judge 评估器。在**评估器**页面，点击**添加告警**，为所有评估器的合计成本创建告警。

Langfuse 会预填指标、评估器过滤器和标签，并排除评估器的测试运行。保存前请检查阈值、时间窗口、通知和其他设置。

**添加告警**菜单还会列出与该评估器关联的告警，以及它们当前的严重程度、触发条件和最近触发时间。最多显示 20 条告警。选择某条告警即可打开它，或点击**查看全部告警**打开按该评估器过滤的告警表格。完整配置流程见[告警指南](https://langfuse.com/docs/observability/features/alerts#alert-setup)。

## 批量评估

用批量评估为一组选定的历史观测在数据摄取之后打分。当你想用新的或更新过的评估器测试已有的生产数据时，这很有用。

要用 LLM-as-a-Judge 评估器做批量评估，为该评估器启用 [Langfuse v4 预览](https://langfuse.com/docs/v4)开关。要在新摄取的数据上实时使用同一个评估器，请升级到 Python SDK ≥ 4.7.0 或 JS/TS SDK ≥ 5.4.0。如果你直接通过 OTEL 摄取数据，请[在你的 OTEL span exporter 上设置 `x-langfuse-ingestion-version: 4`](https://langfuse.com/integrations/native/opentelemetry#real-time-ingestion)。

1. 打开追踪表格。
2. 筛选到你想要评估的时间范围和追踪条件。
3. 选中匹配的行。
4. 点击「操作」→「评估」。
5. 选择评估器，对选中的追踪运行它。

![批量评估前已应用过滤器的追踪表格](https://langfuse.com/images/docs/llm-as-a-judge/observation-backfill.png)

生成的评分会挂到每条选中追踪中匹配的观测上。

## 实验

实验让你的应用在一个数据集上运行并评估输出。这就是你在部署到生产环境之前测试改动的方式。

### 定义

在深入了解实验之前，先理解 Langfuse 中的基本构件会很有帮助：数据集、数据集条目、任务、评分和实验。

| 对象           | 定义                                                                                                                                                                                                                                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **数据集**     | 一组测试用例（数据集条目）。你可以在数据集上运行实验。                                                                                                                                                                                                                                                                                                              |
| **数据集条目** | 数据集中的一个条目。每个数据集条目包含一个输入（要测试的场景），并可选包含期望输出。                                                                                                                                                                                                                                                                                |
| **任务**       | 你想在实验中测试的应用代码。它会在每个数据集条目上执行，你会对输出打分。                                                                                                                                                                                                                                                                                            |
| **评估方法**   | 给实验结果打分的函数。在 Langfuse 实验的语境下，它可以是[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)、通过 [API/SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) 从你自己的代码摄取进来的评分，或者 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)。 |
| **评分**       | 评估的输出。可用的数据类型和细节见[评分](#评分)。                                                                                                                                                                                                                                                                                                                   |
| **实验运行**   | 任务针对数据集中全部条目的一次执行，产生输出（和评分）。                                                                                                                                                                                                                                                                                                            |

这些对象的说明见[实验数据模型](https://langfuse.com/docs/evaluation/experiments/data-model)。

### 这些对象如何协同

概念上发生的是这样：

当你在某个**数据集**上运行实验时，每个**数据集条目**都会被传给你定义的**任务函数**。任务函数通常是你应用中要测试的一次 LLM 调用。任务函数为每个数据集条目产出一个输出。这个过程称为一次**实验运行**。与数据集条目关联的输出集合就是**实验结果**。

你通常想给这些实验结果打分。你可以使用各种[评估方法](#评估方法)，它们接收数据集条目和任务函数产生的输出，并按你定义的标准产出一个评分。基于这些评分，你就能完整了解应用在所有测试用例上的表现。

![实验流程](https://langfuse.com/images/docs/evaluation/experiments-flow.jpg)

你可以对比实验运行，看新的提示词版本是否提升了评分，或找出应用表现吃力的具体输入。基于这些实验结果，你可以决定该改动是否已可以部署到生产环境。

这些对象在底层如何关联，更多细节见[数据模型页面](https://langfuse.com/docs/evaluation/experiments/data-model)。

### 运行实验的方式

你可以**用 Langfuse SDK 以编程方式运行实验**。这让你完全控制任务、评估逻辑等。[进一步了解通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。

你可以**直接在 Langfuse 界面中运行实验**，只需选择数据集和提示词版本。这适合不写代码、快速迭代提示词。[进一步了解通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)。

如果你已经通过 OpenTelemetry 发送追踪，且没有使用 Python 或 JS/TS SDK，请**把实验属性附加到这些 span 上**，让 Langfuse 把它们归为一次实验运行。[进一步了解通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)。

      **Langfuse 执行**


      **本地/CI 执行**




      **Langfuse 数据集**


      [通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)


      [通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)或
      [OpenTelemetry](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)




      **本地数据集**


      不支持


      [通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)或
      [OpenTelemetry](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)

_这一步是可选的，但我们建议在 Langfuse 中管理底层的[数据集](https://langfuse.com/docs/evaluation/experiments/datasets)，这样可以 [1] 在 UI 中获得针对同一数据的不同实验对比表，以及 [2] 依据生产/预发环境的追踪持续改进数据集。_
