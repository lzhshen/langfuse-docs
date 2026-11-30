---
title: 通过 UI 运行实验
description: 在数据集上使用不同的提示词版本和模型运行实验，并直接在 Langfuse UI 中并排对比结果。
---

# 通过 UI 运行实验（提示词实验）

你可以在 Langfuse UI 中通过 UI 运行实验（也称为提示词实验），用来测试[提示词管理](https://langfuse.com/docs/prompt-management)中的不同提示词版本或语言模型，并并排对比结果。

你也可以使用 [LLM-as-a-Judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)或[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)，根据预期输出自动为响应评分，从而在聚合层面进一步分析结果。

_[视频：从 UI 运行提示词实验](https://static.langfuse.com/docs-videos/prompt-experiments.mp4)：Datasets > capital-cities > “Run experiment” > “via User Interface” > Configure。选择提示词 answer-question、版本 3 和模型 gpt-4.1，保留数据集 capital-cities，跳过评估器，为本次运行命名，然后点击 “Run Experiment”。弹出提示确认实验已触发。_

## 为什么使用提示词实验？

- 快速测试不同的提示词版本或模型
- 通过数据集来测试不同的提示词版本和模型，让提示词测试更有条理
- 借助提示词实验快速迭代提示词
- 可选地使用 LLM-as-a-Judge 或代码评估器，根据数据集的预期输出为响应评分
- 在修改提示词时运行测试，防止出现回归

配置实验时选择一个**数据集版本（Dataset Version）**，即可针对历史数据集状态运行。若未选择版本，实验会使用最新版本。参见[在版本化数据集上运行实验](https://langfuse.com/docs/evaluation/experiments/datasets#run-experiments-on-versioned-datasets)。

## 前置条件

<Steps>

### 创建一个可用的提示词

创建一个你想测试和评估的提示词。[如何创建提示词？](https://langfuse.com/docs/prompt-management/get-started)

**提示词可用条件：** 提示词中的变量与将用于本次实验的数据集中的数据集条目键相匹配。参见下面的示例。

<Details>
<Summary>示例：提示词变量与数据集条目键的映射</Summary>

<br />
**提示词：**

```bash You are a Langfuse expert. Answer based on:
{{ documentation }}

Question: {{question}}

```

<br />
**数据集条目：**

```json
{
  "documentation": "Langfuse is an AI Engineering Platform",
  "question": "What is Langfuse?"
}
```

在这个示例中：

- 提示词变量 `{{documentation}}` 映射到 JSON 键 `"documentation"`
- 提示词变量 `{{question}}` 映射到 JSON 键 `"question"`
- 实验要成功运行，这两个键都必须存在于数据集条目的输入 JSON 中

</Details>

<Details>
<Summary>示例：聊天消息占位符的映射</Summary>

除了变量，你还可以把聊天消息提示词中的占位符映射到数据集条目键。
当数据集条目中带有例如聊天消息历史可供使用时，这很有用。
你的聊天提示词需要包含一个带名称的占位符。占位符内的变量不会被解析。

**聊天提示词：**
占位符名称：`message_history`

**数据集条目：**

```json
{
  "message_history": [
    {
      "role": "user",
      "content": "What is Langfuse?"
    },
    {
      "role": "assistant",
      "content": "Langfuse is a tool for tracking and analyzing the performance of language models."
    }
  ],
  "question": "What is Langfuse?"
}
```

在这个示例中：

- 聊天提示词占位符 `message_history` 映射到 JSON 键 `"message_history"`。
- 提示词变量 `{{question}}` 映射到 JSON 键 `"question"`，它是不在占位符消息内的变量。
- 实验要成功运行，这两个键都必须存在于数据集条目的输入 JSON 中

</Details>

### 创建一个可用的数据集

创建一个数据集，其中包含你希望用于提示词实验的输入和预期输出。[如何创建数据集？](https://langfuse.com/docs/evaluation/dataset-runs/datasets)

**数据集可用条件：** [1] 数据集条目以 JSON 对象作为输入，且 [2] 这些对象中的 JSON 键与你将使用的提示词的变量相匹配。参见下面的示例。

 <Details>
<Summary>示例：提示词变量与数据集条目键的映射</Summary>

<br />
**提示词：**

```bash You are a Langfuse expert. Answer based on:
{{ documentation }}

Question: {{question}}

```

<br />
**数据集条目：**

```json
{
  "documentation": "Langfuse is an AI Engineering Platform",
  "question": "What is Langfuse?"
}
```

在这个示例中：

- 提示词变量 `{{documentation}}` 映射到 JSON 键 `"documentation"`
- 提示词变量 `{{question}}` 映射到 JSON 键 `"question"`
- 实验要成功运行，这两个键都必须存在于数据集条目的输入 JSON 中

</Details>

### 配置 LLM 连接

由于提示词会针对每个数据集条目执行，你需要先在项目设置中配置 LLM 连接。[如何配置 LLM 连接？](https://langfuse.com/docs/administration/llm-connection)

### 可选：设置评估器

你可以设置 [LLM-as-a-judge 评估器](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)来评分语义标准，或设置[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)做确定性检查。请确保目标设为实验，并筛选出你要使用的数据集。

</Steps>

## 通过 UI 触发实验（提示词实验）

<Steps>
### 进入数据集
目前实验从数据集的详情页启动。

- **进入** `Your Project` > `Datasets`
- **点击**你要为其启动实验的数据集

  ![带有 capital-cities 基准的数据集列表](https://langfuse.com/images/docs/navigate-to-dataset.png)

### 打开设置页面

**点击** `Run experiment` 打开设置页面

![数据集 Experiments 标签页与 Run experiment 按钮](https://langfuse.com/images/docs/trigger-process.png)

**点击** `Configure`，它位于 `via User Interface` 下。

![选中 via User Interface 的 Run Experiment 对话框](https://langfuse.com/images/docs/trigger-process-2.png)

### 配置实验

1. **设置**实验名称
2. **选择**你要使用的提示词
   - 如果你只有一处动态内容，我们推荐使用带有静态 system 提示词和动态 user 消息的聊天提示词（例如把完整的用户消息作为一个变量）。这样可以确保你能把动态内容映射为 user 消息。
   - 如果你有多处动态内容，我们推荐在提示词中为每处动态内容各创建一个变量。这样可以确保你能把动态内容映射到对应的变量。
3. **设置或选择**你要使用的 LLM 连接
4. **选择**你要使用的数据集
5. **可选地配置结构化输出** - 打开后强制使用 JSON schema 响应格式
   - 从项目中选择已有 schema，或创建一个新的
   - schema 可以在 [Playground](https://langfuse.com/docs/playground) 中创建并保存，然后在这里复用
   - 使用 schema 选择器旁的眼镜图标查看或编辑 schema
6. **可选地选择**你要使用的评估器
7. **点击** `Create` 触发实验

![UI 实验的提示词与模型配置](https://langfuse.com/images/docs/configure_dataset_run.png)

**结构化输出**确保 LLM 响应符合特定的 JSON
schema。当你需要为评估或下游处理获得一致、可解析的输出时，这很有用。你在
Playground 中定义的相同 schema 可以在实验中使用。

这会触发实验，随后你会被重定向到 Experiments 页面。根据提示词的复杂度和数据集的大小，运行可能需要几秒到几分钟。

### 对比运行结果

每次实验运行后，你都可以在 Experiments 表格中查看聚合评分，并并排对比结果。参见[对比实验](https://langfuse.com/docs/evaluation/experiments/compare-experiments)，了解如何选择基线、检查回归并查看单条输出。

_[视频：对比实验运行结果](https://static.langfuse.com/docs-videos/datasets-compare.mp4)：Datasets > capital-cities > “Experiments” 标签页。勾选三个实验，点击选择栏中的 “Compare”，即可并排查看每个条目的输出和评分，然后点击某个输出，在侧边面板中打开该条目的追踪并选择其 generation。_

</Steps>

## 相关资源

- 如果你需要评估完整的应用或 agent 逻辑（包括自定义运行时配置），而不是仅运行提示词，请使用[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。你也可以通过 [webhooks](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#configure-webhook) 从 UI 触发基于 SDK 的评估运行。
- 如果你通过其他语言的 OpenTelemetry 或自定义管道发送追踪，请使用[通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)。

## GitHub 讨论
