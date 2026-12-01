---
title: "4.3 捕获信号"
description: "追踪开始流入后，你希望对它们做出判断，而不必逐条打开。生产信号是用户做出或说出的某种内容，用来表明某一轮对话是否顺利：一次纠正..."
---

# 4.3 捕获信号

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境搭建都请使用该仓库。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/04-monitoring/capturing-signals.md)

## 为什么要捕获信号

追踪开始流入后，你希望对它们有一个判断，而不必逐条打开。生产信号是用户做出或说出的某种内容，用来表明某一轮对话是否顺利：一次纠正、一次重试、一次转人工请求、一句感谢。把它存成追踪上的一条评分，它就能指向值得阅读的那些记录。先从负面信号开始：用户很少会去纠正一个自己满意的回答。

在[4.2 检测主题与问题](topics.md)的 **Sentiment** 中，挫败感会以独立的图块出现，包括全大写的行以及对步骤的反对意见。这些评分正是让你不必打开那张图就能找到这些轮次的方式。

补充材料：

- 文档：[评估生产流量](../../../docs/evaluation/get-started/online.md)
- Academy：[捕获信号](https://langfuse.com/academy/monitoring/capturing-signals)

## 目标

为 Specs 捕获两种对话信号，让你不必打开每条追踪就能找到这些轮次：

- **用户分歧：** Dad 表示反对（"No, that menu isn't there"）。要么 agent 给出的步骤不对，要么应用暴露了自身的局限。
- **全大写挫败感：** Dad 会写出类似 "THIS STILL ISNT WORKING" 的内容。一长串连续的大写字母是一种低成本的确定性线索，说明这段对话可能需要额外关注。它是分诊提示，并不证明 Dad 生气了。

## 起点

```bash
git checkout checkpoint/04-monitoring
```

## 步骤 0：设置评估器模型

分歧评判模型需要项目上有模型连接。`.env` 里的密钥不会填充那个列表。[4.2 检测主题与问题](topics.md)会添加这个连接。如果它已经存在，保留它并继续。如果你跳过了那一节，现在就添加。

1. 在 Langfuse 中打开 **Project Settings → LLM Connections**。
2. 点击 **Add LLM Connection**。
3. 选择 OpenAI，为连接命名，把 OpenAI API 密钥粘贴到 secret 字段。
4. 保存连接。

如果连接已经存在，保留它并继续。

API 密钥只保留在 Langfuse 的 secret 字段中。不要把它粘贴到工作坊记录或共享笔记里。

当第 1 步中的评估器向导要求你选择模型时，选择这个连接和 **5.6 Luna**（`gpt-5.6-luna`）。

![在设置评估器向导中选择评估器模型。选择 5.6 Luna。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/default-evaluation-model.png)

## 步骤 1：接入基于评判模型的监控（Langfuse 界面）

Langfuse 自带一个已发布的 **Detect User Disagreement** 模板。它是一个 LLM-as-a-judge 评估器，从观测中读取变量。

**Detect User Disagreement** 把 `{{conversation_history}}` 映射到每条 input 消息，把 `{{last_user_message}}` 映射到最后一条 input 消息。目标是对根 `dad-it-support-chat-turn` agent 观测。

本步骤的映射请选择 **Detect User Disagreement**。

1. 在 Langfuse 中打开 **Evaluators → New Evaluator**，从 **Template Gallery** 中选择 **Detect User Disagreement**。
2. 在右侧，选择追踪根作为示例观测。如果面板显示的是其他内容，筛选到 `production` 环境。我们要定位的是类型为 Agent 的根观测，也就是记录整条追踪 input 和 output 的地方。**提示**：把鼠标悬停在筛选栏中的筛选器上，就能看到每个筛选器过滤掉了什么。你也可以用 **Ask AI** 来配置筛选器。

   ![在评估器设置面板中选择追踪根作为示例观测。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/select-sample-observation.png)

3. 在 **Map variables to data** 下，从实时观测树中为每个变量绑定数据。展开一行，把鼠标悬停在字段上，然后按 **Use**。不要使用 **Type a JSONPath instead**。
   - `{{conversation_history}}`：展开 **Input**，悬停 **messages**，按 **Use**。绑定结果显示为 **Input → messages**（每条消息）。
   - `{{last_user_message}}`：展开 **Input → messages**，悬停 **last**，按 **Use**。绑定结果显示为 **Input → messages → last**。

   ![在 Input → messages 上按 Use 绑定对话历史。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-disagreement-conversation-history-mapping.png)

   ![在 Input → messages → last 上按 Use 绑定最后一条用户消息。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-disagreement-last-user-message-mapping.png)

4. 在右侧面板中，你可以在示例观测上试运行评估器。

   ![在选中的示例观测上测试 User Disagreement 评估器。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-disagreement-test-evaluator.png)

5. 最后点击 **Create evaluator**。在接下来的界面中，你可以看到每周的粗略成本估算，并设置采样率。只要你点击执行，你的第一个评估器就开始运行了。

   ![使用已配置的筛选器，在传入的观测上执行已保存的评估器。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-disagreement-execute-evaluator.png)

该规则会为在你执行它之后到达的观测打分。预置的批次已经在项目里，因此它只是用于映射和测试的样本。真正获得实时评分的是新的轮次。同一个评估器也可以通过[批量评估](../../../docs/evaluation/get-started/online.md)在历史观测上运行。

## 步骤 2：为全大写挫败感添加代码评估器

上面的监控使用 LLM-as-a-judge，因为它需要语义判断。这一个不需要。我们只是想要一个低成本的确定性检查，找出包含一长串连续大写字母的用户消息，这表示用户可能因为与我们系统的互动而心烦。

代码评估器很适合这种模式：不调用模型，不用设计提示词，只是一条在实时观测上运行的简单规则。

1. 在 Langfuse 中打开 **Evaluators → New Evaluator**，选择 **Detect User Frustration (ALL CAPS)**。在这个视图中，你可以看到一个预先配置好的代码评估器，它针对某个观测的 Input，检查一条消息中是否超过 70% 是大写字母。
2. 定位与分歧监控相同的根 agent 观测：

   ![为用户挫败感代码评估器定位相同的根观测。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-frustration-target-root-observation.png)

3. 对评估器运行一次测试。
4. 点击 **Create Evaluator**，然后点击执行。

这个评估器以 TypeScript 的形式在 Langfuse 的沙箱中运行，因此不会用到 OpenAI 连接。

## 步骤 3：验证监控

```bash
npm run dev
```

发送两轮对话，每一轮应分别点亮一个监控。这些必须是新的轮次，在两个评估器都开始执行之后发送：

1. **分歧**：问一个普通问题，然后回复 "No, that menu isn't there"
2. **全大写**："THIS STILL ISNT WORKING"

在 Langfuse 中，等待评估器运行（几秒后刷新），然后筛选带有相应评估器评分的追踪：

1. 打开 **Tracing**。
2. 打开 **Filters** 侧边栏。
3. 在匹配的评分类型下（例如 All CAPS 用 **Boolean Scores**），选择评估器名称，把操作符设为 `equals`，并选择你关心的值（`true` / `false`）。
4. 表格现在只显示匹配该评分的追踪。

![在 Tracing 中筛选带有特定评估器评分的追踪。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/filter-traces-by-evaluator-score.png)

你也可以让 Halo 把对话信号变成仪表盘，以便查看它们随时间的变化。停留在 Halo 可用作上下文的页面上，打开 **Dashboard** 标签页，让它把你要评估的信号绘制成图表。

![在 Dashboard 标签页中让 Halo 把对话信号随时间的变化绘制成图表。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/halo-conversation-signals-prompt.png)

![对话信号仪表盘，每个评分一张图表。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/monitoring/user-frustration-dashboard.png)

用户分歧是高信号事件。当用户对 agent 刚给出的回答表示反对时，几乎可以肯定某个地方出了问题：错误的工具结果、缺失的上下文、一条与他们手上的 iPhone 不符的指令。这些是你想最先阅读的追踪，也是在[05 构建评估数据集](../05-dataset.md)中转成数据集条目的首选候选。

全大写信号是一个更粗糙的线索，说明对话可能正在出问题。与分歧评判模型搭配使用，它是一个很好的「先看这些」监控。

打开项目里已有的几条追踪，把它们与你刚打分的两个轮次做对比。随着更多生产轮次到来，同样的评估器会为它们打分。

## 附加：用决策模型捕获对话信号

[决策模型](../../../docs/evaluation/evaluation-methods/decision-models.md)为每个问题返回带类型的答案，而不是自由文本，因此在你不需要书面推理时，它是更便宜的评估器。

借助它，我们可以一次捕获多种信号。

1. 前往评估器库。
2. 选择 **Detect conversation signals**。
3. 在一两个示例上测试它。
4. 保存。

## 总结

评分回答了要打开哪些追踪。[4.1 错误分析](error-analysis.md)则告诉你如何决定还值得添加哪些信号：阅读实际出错的地方，并为它命名。[仪表盘](../../../docs/metrics/features/custom-dashboards.md)是评分随时间变成趋势的地方。

这些监控捕获的追踪也是下一步[05 构建评估数据集](../05-dataset.md)的最佳来源，因为它们是真实的行为示例，正是你想固定下来或修正的。

## 结束状态

这是[05 构建评估数据集](../05-dataset.md)的起点。
