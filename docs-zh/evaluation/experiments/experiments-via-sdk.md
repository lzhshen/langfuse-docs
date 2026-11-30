---
title: 通过 SDK 运行实验
description: 使用 Langfuse SDK 启动实验，以编程方式测试你的应用
---

# 通过 SDK 运行实验

通过 SDK 运行实验，可以以编程方式让你的应用或提示词在数据集上逐条循环执行，并可选地对结果应用评估方法。你可以用托管在 Langfuse 上的数据集，也可以用本地数据集，作为实验的基础。

更详细的通过 SDK 运行实验说明，参见 [JS/TS SDK 参考](https://js.reference.langfuse.com/classes/_langfuse_client.ExperimentManager.html)和 [Python SDK 参考](https://python.reference.langfuse.com/langfuse#Langfuse.run_experiment)。

从 Python SDK v4 或 JS/TS SDK v5 升级？数据集运行辅助方法（以及 JS/TS 中的 `item.link()`）已被移除。参见 [Python v4 → v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5)和 [JS/TS v5 → v6](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6)迁移指南。

**不使用 Python 或 JS/TS？** 直接用
[OpenTelemetry 实验属性](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)摄取实验追踪。
Experiment runner SDK 会为你设置这些属性。

## 为什么使用 SDK 运行实验？

- 完全自由地使用你自己的应用逻辑
- 用自定义评分函数评估单个条目的输出和整个运行的结果
- 当你想在 Langfuse UI 中编写确定性的 Python 或 TypeScript 检查，并在观测和实验之间复用时，使用[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)
- 在同一个数据集上并行运行多个实验
- 易于接入你现有的评估基础设施
- [在 CI/CD 中运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd)，在上线前捕获回归

## Experiment runner SDK

Python 和 JS/TS SDK 都提供了在数据集上运行实验的高层抽象。数据集既可以是本地的，也可以托管在 Langfuse 上。使用 Experiment runner 是我们的 SDK 在数据集上运行实验的推荐方式。

实验运行器会自动处理：

- **并发执行**：任务并发可配置上限
- **自动追踪**：为所有执行创建追踪，便于观测
- **灵活的评估**：同时支持条目级和运行级评估器
- **错误隔离**：单个失败不会中断整个实验
- **数据集集成**：便于比较和追踪

Experiment runner SDK 既支持托管在 Langfuse 上的数据集，也支持本地数据。在 Langfuse v4 和当前的 SDK 中，两者都会出现在 **Experiments** 下，并可在 UI 中比较。托管数据集还额外提供共享的测试用例和历史数据集版本。参见[比较实验](https://langfuse.com/docs/evaluation/experiments/compare-experiments)。

### 基本用法

先用最简单的实验，在本地数据上测试你的任务函数。如果你已经在 Langfuse 中有了数据集，[参见这里](#配合-langfuse-数据集使用)。

**Python SDK**

```python
from langfuse import get_client
from langfuse.openai import OpenAI

# Initialize client
langfuse = get_client()

# Define your task function
def my_task(*, item, **kwargs):
    question = item["input"]
    response = OpenAI().chat.completions.create(
        model="gpt-4.1", messages=[{"role": "user", "content": question}]
    )

    return response.choices[0].message.content


# Run experiment on local data
local_data = [
    {"input": "What is the capital of France?", "expected_output": "Paris"},
    {"input": "What is the capital of Germany?", "expected_output": "Berlin"},
]

result = langfuse.run_experiment(
    name="Geography Quiz",
    description="Testing basic functionality",
    data=local_data,
    task=my_task,
)

# Use format method to display results
print(result.format())
```

**JS/TS SDK**

请确保 OpenTelemetry 已正确配置，追踪才能送达 Langfuse。配置细节参见[追踪设置文档](https://langfuse.com/docs/observability/sdk/overview#initialize-tracing)。执行结束时务必刷新 span 处理器，确保所有追踪都已发送。

```typescript
import { OpenAI } from "openai";
import { NodeSDK } from "@opentelemetry/sdk-node";

import {
  LangfuseClient,
  ExperimentTask,
  ExperimentItem,
} from "@langfuse/client";
import { observeOpenAI } from "@langfuse/openai";
import { LangfuseSpanProcessor } from "@langfuse/otel";

// Initialize OpenTelemetry
const otelSdk = new NodeSDK({ spanProcessors: [new LangfuseSpanProcessor()] });
otelSdk.start();

// Initialize client
const langfuse = new LangfuseClient();

// Run experiment on local data
const localData: ExperimentItem[] = [
  { input: "What is the capital of France?", expectedOutput: "Paris" },
  { input: "What is the capital of Germany?", expectedOutput: "Berlin" },
];

// Define your task function
const myTask: ExperimentTask = async (item) => {
  const question = item.input;

  const response = await observeOpenAI(new OpenAI()).chat.completions.create({
    model: "gpt-4.1",
    messages: [
      {
        role: "user",
        content: question,
      },
    ],
  });

  return response.choices[0].message.content;
};

// Run the experiment
const result = await langfuse.experiment.run({
  name: "Geography Quiz",
  description: "Testing basic functionality",
  data: localData,
  task: myTask,
});

// Print formatted result
console.log(await result.format());

// Important: shut down OTEL SDK to deliver traces
await otelSdk.shutdown();
```

**JS/TS SDK 注意**：请确保 OpenTelemetry 已正确配置，追踪才能送达 Langfuse。配置细节参见[追踪设置文档](https://langfuse.com/docs/observability/sdk/overview#initialize-tracing)。执行结束时务必刷新 span 处理器，确保所有追踪都已发送。

在 Langfuse v4 和当前的 SDK 中，本地数据实验无需托管数据集也会出现在 **Experiments** 中。每次任务执行还会创建一条追踪，便于调试。本地数据意味着输入来自你的进程；实验数据仍会发送到你配置的 Langfuse 实例。

### 配合 Langfuse 数据集使用

直接在存储在 Langfuse 中的数据集上运行实验，自动获得追踪和比较能力。

**Python SDK**

```python
from langfuse import get_client
from langfuse.openai import OpenAI

# Initialize client
langfuse = get_client()

# Define your task function
def my_task(*, item, **kwargs):
    question = item.input # `run_experiment` passes a `DatasetItem` to the task function. The input of the dataset item is available as `item.input`.
    response = OpenAI().chat.completions.create(
        model="gpt-4.1", messages=[{"role": "user", "content": question}]
    )

    return response.choices[0].message.content

# Get dataset from Langfuse
dataset = langfuse.get_dataset("my-evaluation-dataset")

# Run experiment directly on the dataset
result = dataset.run_experiment(
    name="Production Model Test",
    description="Monthly evaluation of our production model",
    task=my_task # see above for the task definition
)

# Use format method to display results
print(result.format())
```

**JS/TS SDK**

```typescript
// Get dataset from Langfuse
const dataset = await langfuse.dataset.get("my-evaluation-dataset");

// Run experiment directly on the dataset
const result = await dataset.runExperiment({
  name: "Production Model Test",
  description: "Monthly evaluation of our production model",
  task: myTask, // see above for the task definition
});

// Use format method to display results
console.log(await result.format());

// Important: shut down OpenTelemetry to ensure traces are sent to Langfuse
await otelSdk.shutdown();
```

使用 Langfuse 数据集时，Langfuse 会自动创建数据集运行，可在 UI 中用于比较。这样可以随时间追踪实验表现，并在同一数据集上比较不同方案。

默认情况下，获取数据集会返回其最新版本。获取时传入版本时间戳，即可针对该历史状态运行，包括其间已被更新或删除的条目。参见[在带版本的数据集上运行实验](https://langfuse.com/docs/evaluation/experiments/datasets#run-experiments-on-versioned-datasets)。

### 高级功能

用评估器和高级配置选项增强你的实验。

#### 评估器

评估器在条目级别评估任务输出的质量。它们接收每个条目的输入、元数据、输出和预期输出，返回评估指标，这些指标会作为评分记录在 Langfuse 的追踪上。

这些 SDK 评估器函数在你的实验进程中运行。如果你想在 Langfuse UI 中编写确定性的评估器代码，并由 Langfuse 在实验观测上执行，请使用[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)。

**Python SDK**

```python
from langfuse import Evaluation

# Define evaluation functions
def accuracy_evaluator(*, input, output, expected_output, metadata, **kwargs):
    if expected_output and expected_output.lower() in output.lower():
        return Evaluation(name="accuracy", value=1.0, comment="Correct answer found")

    return Evaluation(name="accuracy", value=0.0, comment="Incorrect answer")

def length_evaluator(*, input, output, **kwargs):
    return Evaluation(name="response_length", value=len(output), comment=f"Response has {len(output)} characters")

# Use multiple evaluators
result = langfuse.run_experiment(
    name="Multi-metric Evaluation",
    data=test_data,
    task=my_task,
    evaluators=[accuracy_evaluator, length_evaluator]
)

print(result.format())
```

**JS/TS SDK**

```typescript
// Define evaluation functions
const accuracyEvaluator = async ({ input, output, expectedOutput }) => {
  if (
    expectedOutput &&
    output.toLowerCase().includes(expectedOutput.toLowerCase())
  ) {
    return {
      name: "accuracy",
      value: 1.0,
      comment: "Correct answer found",
    };
  }
  return {
    name: "accuracy",
    value: 0.0,
    comment: "Incorrect answer",
  };
};

const lengthEvaluator = async ({ input, output }) => {
  return {
    name: "response_length",
    value: output.length,
    comment: `Response has ${output.length} characters`,
  };
};

// Use multiple evaluators
const result = await langfuse.experiment.run({
  name: "Multi-metric Evaluation",
  data: testData,
  task: myTask,
  evaluators: [accuracyEvaluator, lengthEvaluator],
});

console.log(await result.format());
```

#### 运行级评估器

运行级评估器评估整个实验的结果，并计算汇总指标。在 Langfuse 数据集上运行时，这些评分会附加到完整的数据集运行上，用于追踪整体实验表现。

**Python SDK**

```python
from langfuse import Evaluation

def average_accuracy(*, item_results, **kwargs):
    """Calculate average accuracy across all items"""
    accuracies = [
        eval.value for result in item_results
        for eval in result.evaluations
        if eval.name == "accuracy"
    ]

    if not accuracies:
        return Evaluation(name="avg_accuracy", value=None)

    avg = sum(accuracies) / len(accuracies)

    return Evaluation(name="avg_accuracy", value=avg, comment=f"Average accuracy: {avg:.2%}")

result = langfuse.run_experiment(
    name="Comprehensive Analysis",
    data=test_data,
    task=my_task,
    evaluators=[accuracy_evaluator],
    run_evaluators=[average_accuracy]
)

print(result.format())
```

**JS/TS SDK**

```typescript
const averageAccuracy = async ({ itemResults }) => {
  // Calculate average accuracy across all items
  const accuracies = itemResults
    .flatMap((result) => result.evaluations)
    .filter((evaluation) => evaluation.name === "accuracy")
    .map((evaluation) => evaluation.value as number);

  if (accuracies.length === 0) {
    return { name: "avg_accuracy", value: null };
  }

  const avg = accuracies.reduce((sum, val) => sum + val, 0) / accuracies.length;

  return {
    name: "avg_accuracy",
    value: avg,
    comment: `Average accuracy: ${(avg * 100).toFixed(1)}%`,
  };
};

const result = await langfuse.experiment.run({
  name: "Comprehensive Analysis",
  data: testData,
  task: myTask,
  evaluators: [accuracyEvaluator],
  runEvaluators: [averageAccuracy],
});

console.log(await result.format());
```

#### 多模态实验

基于 SDK 的实验可以运行包含媒体附件的数据集，附件可位于 `input`、`expectedOutput` 或 `metadata` 中。通过 SDK 获取数据集时，每个媒体 token 默认会被解析成带签名的 `LangfuseMediaReference`。

基于 SDK 的实验支持多模态数据集，需要 Python SDK
`>= 4.10.0` 和 JS/TS SDK `@langfuse/client >= 5.6.0`。基于 UI 的
实验暂不支持带媒体附件的数据集条目。

**Python SDK**

```python
from langfuse import get_client
from langfuse.media import LangfuseMediaReference

langfuse = get_client()

dataset = langfuse.get_dataset("visual-qa")

def my_multi_modal_task(*, item, **kwargs):
    image = item.input["image"]
    assert isinstance(image, LangfuseMediaReference)

    # Use the format expected by your model provider.
    image_data_uri = image.fetch_data_uri()

    # Call your multi-modal application here.
    return run_visual_qa(
        question=item.input["question"],
        image=image_data_uri,
    )

result = dataset.run_experiment(
    name="Visual QA",
    task=my_multi_modal_task,
)
```

**JS/TS SDK**

```typescript
import {
  LangfuseClient,
  LangfuseMediaReference,
} from "@langfuse/client";

const langfuse = new LangfuseClient();

const dataset = await langfuse.dataset.get("visual-qa");

const result = await dataset.runExperiment({
  name: "Visual QA",
  task: async (item) => {
    const image = item.input.image as LangfuseMediaReference;

    // Use the format expected by your model provider.
    const imageDataUri = await image.fetchDataUri();

    // Call your multi-modal application here.
    return runVisualQa({
      question: item.input.question,
      image: imageDataUri,
    });
  },
});
```

`LangfuseMediaReference` 提供了若干辅助方法，可以把媒体取为原始字节、原始 base64 或 data URI：

| SDK    | 字节            | Base64           | Data URI           |
| ------ | --------------- | ---------------- | ------------------ |
| Python | `fetch_bytes()` | `fetch_base64()` | `fetch_data_uri()` |
| JS/TS  | `fetchBytes()`  | `fetchBase64()`  | `fetchDataUri()`   |

解析出的 URL 是带签名的，并且会过期。如果 URL 在实验使用它之前就过期了，请重新获取数据集以拿到新的媒体引用。

#### 异步任务与评估器

任务函数和评估器都可以是异步的。

**Python SDK**

```python
import asyncio
from langfuse.openai import AsyncOpenAI

async def async_llm_task(*, item, **kwargs):
    """Async task using OpenAI"""
    client = AsyncOpenAI()
    response = await client.chat.completions.create(
        model="gpt-4",
        messages=[{"role": "user", "content": item["input"]}]
    )

    return response.choices[0].message.content

# Works seamlessly with async functions
result = langfuse.run_experiment(
    name="Async Experiment",
    data=test_data,
    task=async_llm_task,
    max_concurrency=5  # Control concurrent API calls
)

print(result.format())
```

**JS/TS SDK**

```typescript
import OpenAI from "openai";

const asyncLlmTask = async (item) => {
  // Async task using OpenAI
  const client = new OpenAI();
  const response = await client.chat.completions.create({
    model: "gpt-4",
    messages: [{ role: "user", content: item.input }],
  });

  return response.choices[0].message.content;
};

// Works seamlessly with async functions
const result = await langfuse.experiment.run({
  name: "Async Experiment",
  data: testData,
  task: asyncLlmTask,
  maxConcurrency: 5, // Control concurrent API calls
});

console.log(await result.format());
```

#### 配置选项

用各种配置选项自定义实验行为。

**Python SDK**

```python
result = langfuse.run_experiment(
    name="Configurable Experiment",
    run_name="Custom Run Name", # will be dataset run name if dataset is used
    description="Experiment with custom configuration",
    data=test_data,
    task=my_task,
    evaluators=[accuracy_evaluator],
    run_evaluators=[average_accuracy],
    max_concurrency=10,  # Max concurrent executions
    metadata={  # Attached to all traces
        "model": "gpt-4",
        "temperature": 0.7,
        "version": "v1.2.0"
    }
)

print(result.format())
```

**JS/TS SDK**

```typescript
const result = await langfuse.experiment.run({
  name: "Configurable Experiment",
  runName: "Custom Run Name", // will be dataset run name if dataset is used
  description: "Experiment with custom configuration",
  data: testData,
  task: myTask,
  evaluators: [accuracyEvaluator],
  runEvaluators: [averageAccuracy],
  maxConcurrency: 10, // Max concurrent executions
  metadata: {
    // Attached to all traces
    model: "gpt-4",
    temperature: 0.7,
    version: "v1.2.0",
  },
});

console.log(await result.format());
```

### Autoevals 集成

通过 [autoevals 库](https://github.com/braintrustdata/autoevals)集成，使用预构建的评估函数。

**Python SDK**

Python SDK 通过直接集成支持 AutoEvals 评估器：

```python
from langfuse.experiment import create_evaluator_from_autoevals
from autoevals.llm import Factuality

evaluator = create_evaluator_from_autoevals(Factuality())

result = langfuse.run_experiment(
    name="Autoevals Integration Test",
    data=test_data,
    task=my_task,
    evaluators=[evaluator]
)

print(result.format())
```

**JS/TS SDK**

JS SDK 与 AutoEvals 库无缝集成，可使用预构建的评估函数：

```typescript
import { Factuality, Levenshtein } from "autoevals";
import { createEvaluatorFromAutoevals } from "@langfuse/client";

// Convert AutoEvals evaluators to Langfuse-compatible format
const factualityEvaluator = createEvaluatorFromAutoevals(Factuality());
const levenshteinEvaluator = createEvaluatorFromAutoevals(Levenshtein());

// Use with additional parameters
const customFactualityEvaluator = createEvaluatorFromAutoevals(
  Factuality,
  { model: "gpt-4o" } // Additional AutoEvals parameters
);

const result = await langfuse.experiment.run({
  name: "AutoEvals Integration Test",
  data: testDataset,
  task: myTask,
  evaluators: [
    factualityEvaluator,
    levenshteinEvaluator,
    customFactualityEvaluator,
  ],
});

console.log(await result.format());
```

## 可选：从 UI 触发 SDK 实验

设置通过 SDK 运行实验时，允许从 Langfuse UI 触发实验运行会很有用。

你需要设置一个 HTTP 端点，用来接收来自 Langfuse 的触发请求。

<Steps>

### 进入数据集

- **导航到** `Your Project` > `Datasets`
- **点击**你想为其设置远程实验触发器的数据集

  ![带首都城市基准的数据集列表](https://langfuse.com/images/docs/navigate-to-dataset.png)

### 打开设置页

**点击** `Run experiment` 打开设置页

![数据集实验标签页及 Run experiment 按钮](https://langfuse.com/images/docs/trigger-process.png)

**点击** `Configure`（在 `via Webhook` 下）。

![已选中 via Webhook 的 Run Experiment 对话框](https://langfuse.com/images/docs/trigger-remote-experiment-1.png)

### 配置 webhook

**填写**你的外部评估服务 URL，实验被触发时该服务会收到 webhook。
**指定**默认配置，该配置会发送到你的 webhook。用户在触发实验时可以修改它。

远程实验触发请求可以选择携带与[提示词 webhook](https://langfuse.com/docs/prompt-management/features/webhooks-slack-integrations)相同的、经 HMAC 签名的 `x-langfuse-signature` 请求头。在设置表单中启用请求签名，并在 **Advanced Options** 中配置额外的自定义请求头。已有的、不带签名或自定义请求头的触发器仍可继续工作。你的端点应快速返回 2xx 响应，并异步运行实验。

![带请求签名和自定义请求头的远程实验触发设置表单](https://langfuse.com/images/docs/trigger-remote-experiment-2.png)

### 触发实验

配置完成后，团队成员可以通过 **via Webhook** 选项下的 `Run` 按钮触发远程实验。Langfuse 会把数据集元数据（ID 和名称）以及自定义配置一起发送到你的 webhook。

![已配置的 via Webhook 选项，含 Run 按钮和设置控件](https://langfuse.com/images/docs/trigger-remote-experiment-3.png)

</Steps>

**典型工作流**：你的 webhook 收到请求，从 Langfuse 获取数据集，用数据集条目运行你的应用，评估结果，并把评分作为一次新的实验运行摄取回 Langfuse。
