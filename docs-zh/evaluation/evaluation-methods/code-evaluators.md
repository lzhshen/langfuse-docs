---
title: 代码评估器
description: 在 Langfuse 中使用 Python 或 TypeScript 代码，对观测和实验运行确定性评估。
---

# 代码评估器

**该功能在哪里可用？**

| 套餐        | 可用性 |
| ----------- | ------ |
| Hobby       | 可用   |
| Core        | 可用   |
| Pro         | 可用   |
| Enterprise  | 可用   |
| Self Hosted | 可用   |

**自托管：** 代码评估器需要配置[代码评估器
调度器](https://langfuse.com/self-hosting/configuration/code-evaluators)。未设置调度器时，
该功能处于禁用状态。如果你希望在自有的沙箱化执行器上运行评估器代码，而不是在
AWS Lambda 上运行，请参阅[外部 HTTP
调度器](https://langfuse.com/self-hosting/configuration/code-evaluators#external-dispatcher)。

代码评估器要求观测通过基于 OpenTelemetry 的 SDK 摄取：
Python SDK v3+ 或 JS/TS SDK v4+。如有需要，请参阅 [Python v2 → v3 迁移
指南](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v2-to-v3)或 [JS/TS v3 →
v4 迁移指南](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v3-to-v4)。

代码评估器在 Langfuse 中运行自定义的 Python 或 TypeScript 逻辑，返回一个或多个[评分](https://langfuse.com/docs/evaluation/scores/overview)。凡是需要确定性、客观检查、且代码比基于模型的判断更可靠的场景，都可以使用它。

常见示例包括精确匹配检查、正则校验、JSON 可解析性、schema 校验、关键词检查、工具调用检查，以及自定义业务规则。

如果评估需要语义判断、基于评分标准的推理，或者诸如有用性、语气、回答质量这类主观评估，请改用 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)。要用评估器和规则为线上生产追踪打分，请先从[评估生产流量](https://langfuse.com/docs/evaluation/get-started/online)开始。

_[视频：设置代码评估器](https://static.langfuse.com/docs-videos/2026-08-21-evaluator-code-setup.mp4)：Evaluators > “New evaluator” > 浏览模板，搜索并选择 “Detect User Frustration (ALL CAPS)”（TypeScript 代码评估器）。在 “Test with sample observations” 中筛选出支持聊天机器人的 generation，选中一个并点击 “Run test on this sample”，查看评分和评论。点击右下角的 “Create evaluator” 即可保存。_

## 如何使用代码评估器？

代码评估器可以运行在两类数据上：**观测**（来自线上生产流量的单个操作）或**实验**（受控的测试数据集）。选择哪一类，取决于你是在开发阶段做测试，还是在监控生产环境。

### 决策树

<Card className="border-2 border-primary">
  <CardContent className="p-4 text-center font-semibold">
    哪些数据需要确定性评估？
  </CardContent>
</Card>

↓

  <Card className="border-2 border-primary w-full">
    <CardHeader className="p-4">
      <CardTitle className="text-base text-center">线上生产数据</CardTitle>
      <CardDescription className="text-center text-xs">监控实时流量</CardDescription>
    </CardHeader>
  </Card>

↓

  <Card className="border-2 border-primary w-full">
    <CardContent className="p-3">
      观测
      单个操作：LLM 调用、检索、工具调用
    </CardContent>
  </Card>

  <Card className="border-2 border-primary w-full">
    <CardHeader className="p-4">
      <CardTitle className="text-base text-center">离线实验数据</CardTitle>
      <CardDescription className="text-center text-xs">在受控环境中测试</CardDescription>
    </CardHeader>
  </Card>

↓

  <Card className="border-2 border-primary w-full">
    <CardContent className="p-3">
      实验
      带数据集的受控测试用例
    </CardContent>
  </Card>

**生产模式**：团队通常在开发阶段使用**实验**验证确定性检查，然后在生产环境部署**观测级**评估器，实现可扩展的监控。

### 理解每种评估目标

**线上生产数据**

对追踪中的单个观测运行评估器，例如 LLM 调用、检索操作、embedding 生成或工具调用。

使用 **Is Root Observation** 筛选器来定位逻辑根：没有物理父级的观测，或由 SDK 显式标记为应用根的观测。逻辑根可能仍有物理父级；需要定位某个具体操作时，请改用名称或类型筛选器。

**为什么选择观测作为目标**

- **操作级精度**：按观测类型筛选，只评估真正重要的操作，而不是整条追踪。
- **确定性的生产监控**：对线上流量检查 JSON 合法性、schema 合规性、精确匹配或业务规则。
- **组合式评估**：在同一条追踪内，对不同操作运行不同的代码评估器。
- **组合筛选**：把观测筛选器与追踪筛选器叠加，例如 `userId`、`sessionId`、标签、版本和元数据。

**数据流**

当进入的观测匹配某条规则的筛选条件时，该规则会触发它关联的代码评估器。评分会附加到该具体观测上。

**示例用例**

- 校验 LLM 的最终响应是可解析的 JSON
- 检查工具调用是否包含必需的参数
- 对选定的模型调用强制执行自定义业务规则

**离线实验数据**

在受控的测试数据集上运行评估器，在可复现的环境中比较模型版本、提示词变体或系统配置。

**为什么选择实验作为目标**

- 开发流程需要确定性的通过/失败检查
- 你想比较多个提示词版本或模型配置
- 你拥有带预期输出或元数据的数据集，评估器需要检查这些内容

**数据流**

每次实验运行都会生成追踪和观测，你选定的评估器可以为其打分。评估器接收观测数据，以及实验条目上下文，例如预期输出和条目元数据。

1. 创建数据集，包含测试输入，并可选择包含预期输出。
2. 通过 UI 或 SDK 运行实验。请参阅[通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)或[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。
3. 选择代码评估器为生成的观测打分。
4. 比较各次实验运行的结果，做出数据驱动的决策。

**示例用例**

- 在客服问题数据集上比较两个提示词版本，检查每个响应是否包含必需的 JSON 字段

## 分步设置

<Steps>

### 创建代码评估器

前往 Evaluators 页面，点击 **New evaluator**。在模板库中选择 **代码评估器**，然后选择 Python 或 TypeScript。

![带有 New evaluator 按钮的 Evaluators 页面](https://langfuse.com/images/docs/evaluation/create-evaluator.png)

### 定义并测试评估器

评估器定义包含语言，以及 Langfuse 运行的 `evaluate` 函数。[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)决定它运行在哪些进入的观测上。

实现 `evaluate` 函数。保持代码的确定性，并遵守[运行时限制](#运行时限制)。

在右侧筛选出有代表性的样例观测，选中一个并运行评估器。用测试结果确认传给 `ctx` 的观测字段和实验字段与代码的预期一致。

与 LLM-as-a-Judge 不同，代码评估器没有单独的变量映射步骤。你的代码直接从 `ctx` 读取所需数据。

![用样例观测测试代码评估器](https://langfuse.com/images/docs/evaluation/test-code-evaluator.png)

### 保存评估器

保存之后，你可以：

- 用选择测试样本时使用的筛选条件创建一条[规则](https://langfuse.com/docs/evaluation/core-concepts#evaluators-and-rules)，或者把评估器关联到已有规则上，让它在进入的观测上运行。
- 不创建规则继续。你仍然可以把该评估器用于[批量评估](https://langfuse.com/docs/evaluation/core-concepts#batch-evaluation)或[提示词实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)。

</Steps>

## 函数约定

每个评估器都暴露一个 `evaluate` 函数。Langfuse 传入 `EvaluationContext`，并期望返回包含一个或多个评分的 `EvaluationResult`。

**Python**

```python
from dataclasses import dataclass, field
from typing import Any


@dataclass
class ToolCall:
    id: str = ""
    name: str = ""
    arguments: Any = None
    type: str = ""
    index: int = 0


@dataclass
class ObservationContext:
    input: Any = None
    output: Any = None
    metadata: Any = None
    tool_calls: list[ToolCall] = field(default_factory=list)


@dataclass
class ExperimentContext:
    item_expected_output: Any = None
    item_metadata: Any = None


@dataclass
class EvaluationContext:
    observation: ObservationContext
    experiment: ExperimentContext | None = None


@dataclass
class Score:
    name: str
    value: int | float | str | bool
    data_type: str
    comment: str | None = None
    config_id: str | None = None
    metadata: dict[str, Any] | None = None


@dataclass
class EvaluationResult:
    scores: list[Score]


def evaluate(ctx: EvaluationContext) -> EvaluationResult:
    output_present = ctx.observation.output is not None

    return EvaluationResult(
        scores=[
            Score(
                name="Output present",
                value=output_present,
                data_type="BOOLEAN",
                comment=(
                    "Observation output is present."
                    if output_present
                    else "Observation output is missing."
                ),
                metadata={"rule": "output_present"},
            )
        ]
    )
```

**TypeScript**

```ts
type ToolCall = {
  id: string;
  name: string;
  arguments: unknown;
  type: string;
  index: number;
};

type EvaluationContext = {
  observation: {
    input: any;
    output: any;
    metadata: any;
    toolCalls: ToolCall[];
  };
  experiment:
    | {
        itemExpectedOutput: any;
        itemMetadata: any;
      }
    | undefined;
};

type ScoreBase = {
  name: string;
  comment?: string;
  configId?: string | null;
  metadata?: Record<string, unknown>;
};

type NumericScore = ScoreBase & {
  dataType: "NUMERIC";
  value: number;
};

type BooleanScore = ScoreBase & {
  dataType: "BOOLEAN";
  value: boolean;
};

type CategoricalScore = ScoreBase & {
  dataType: "CATEGORICAL";
  value: string;
};

type TextScore = ScoreBase & {
  dataType: "TEXT";
  value: string;
};

type Score = NumericScore | BooleanScore | CategoricalScore | TextScore;

type EvaluationResult = {
  scores: Score[];
};

function evaluate({
  observation: { input, output, metadata, toolCalls },
  experiment,
}: EvaluationContext): EvaluationResult {
  const itemExpectedOutput = experiment?.itemExpectedOutput;
  const itemMetadata = experiment?.itemMetadata;
  const outputPresent = output != null;

  return {
    scores: [
      {
        name: "Output present",
        value: outputPresent,
        dataType: "BOOLEAN",
        comment: outputPresent
          ? "Observation output is present."
          : "Observation output is missing.",
        metadata: {
          rule: "output_present",
          hasInput: input != null,
          hasObservationMetadata: metadata != null,
          toolCallCount: toolCalls.length,
          hasExpectedOutput: itemExpectedOutput != null,
          hasExperimentMetadata: itemMetadata != null,
        },
      },
    ],
  };
}
```

### 上下文字段

| 字段                                                                                              | 说明                                                                                            |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `ctx.observation.input`                                                                           | 评估器目标所选中观测上记录的输入。                                                              |
| `ctx.observation.output`                                                                          | 评估器目标所选中观测上记录的输出。                                                              |
| `ctx.observation.metadata`                                                                        | 该观测上记录的元数据。                                                                          |
| `ctx.observation.tool_calls` (Python) / `ctx.observation.toolCalls` (TypeScript)                  | 按顺序排列的调用，包含 `id`、`name`、`arguments`、`type` 和 `index`。合法的 JSON 参数会被解析。 |
| `ctx.experiment`                                                                                  | 仅当评估器运行在实验上时才存在。                                                                |
| `ctx.experiment.item_expected_output` (Python) / `ctx.experiment.itemExpectedOutput` (TypeScript) | 实验条目的预期输出。                                                                            |
| `ctx.experiment.item_metadata` (Python) / `ctx.experiment.itemMetadata` (TypeScript)              | 实验条目的元数据。                                                                              |

### 评分字段

| 字段                     | 说明                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                   | 必填的评分名称。                                                                                                                                   |
| `value`                  | 必填的评分值。                                                                                                                                     |
| `data_type` / `dataType` | 必填的评分数据类型。支持的值为 [`NUMERIC`、`CATEGORICAL`、`BOOLEAN` 和 `TEXT`](https://langfuse.com/docs/evaluation/scores/overview#score-types)。 |
| `comment`                | 可选，随评分一起存储的理由或说明。                                                                                                                 |
| `config_id` / `configId` | 可选的评分配置 ID。提供后，评分必须满足所引用的[评分配置](https://langfuse.com/faq/all/manage-score-configs)。                                     |
| `metadata`               | 可选，随评分一起存储的元数据。                                                                                                                     |

## 示例：精确匹配

该示例返回一个布尔评分：当观测输出与实验条目的预期输出完全一致时为通过。

**Python**

```python
def evaluate(ctx: EvaluationContext) -> EvaluationResult:
    """Evaluates one observation and returns one or more Langfuse scores."""
    expected_output = (
        ctx.experiment.item_expected_output if ctx.experiment is not None else None
    )
    matches_expected_output = (
        expected_output is not None and ctx.observation.output == expected_output
    )

    return EvaluationResult(
        scores=[
            Score(
                name="Exact match",
                value=matches_expected_output,
                data_type="BOOLEAN",
                comment=(
                    "Output exactly matches the expected output."
                    if matches_expected_output
                    else "Output does not match the expected output."
                ),
            )
        ]
    )
```

**TypeScript**

```ts
/**
 * Evaluates one observation and returns one or more Langfuse scores.
 */
function evaluate({
  observation: { input, output, metadata },
  experiment,
}: EvaluationContext): EvaluationResult {
  const itemExpectedOutput = experiment?.itemExpectedOutput;
  const itemMetadata = experiment?.itemMetadata;
  const matchesExpectedOutput =
    itemExpectedOutput != null && output === itemExpectedOutput;

  return {
    scores: [
      {
        name: "Exact match",
        value: matchesExpectedOutput,
        dataType: "BOOLEAN",
        comment: matchesExpectedOutput
          ? "Output exactly matches the expected output."
          : "Output does not match the expected output.",
        metadata: {
          hasInput: input != null,
          hasObservationMetadata: metadata != null,
          hasExperimentMetadata: itemMetadata != null,
        },
      },
    ],
  };
}
```

## 调试代码评估器执行

每次代码评估器执行都会创建一条追踪，让你能完整看到评估过程。你可以检查选中的输入和输出、实验上下文、运行时延迟、返回的评分、日志和错误。

在追踪表格中筛选环境 `langfuse-code-eval`，即可显示代码评估器的执行追踪：

![筛选出代码评估器执行记录的追踪
  表格](https://langfuse.com/images/docs/code-evaluators/debugging.png)

<Details>
<Summary>代码评估器执行状态</Summary>

- **Completed**：评估成功完成，并返回了合法的评分。
- **Error**：评估失败（点击执行追踪 ID 查看输入、输出、延迟、日志和错误详情）。
- **Pending**：评估已排队，等待运行。

</Details>

在启用新评估器之前，先使用评估器的测试运行。这是验证所选观测数据、实验上下文、评分名称、评分值和评分数据类型最快的方式。

## 运行时限制

代码评估器面向紧凑、确定性的检查，这类检查可以快速、安全地在大量观测上运行。

代码评估器需要某个特定的第三方库或网络访问？
请在 [GitHub
Discussions](https://github.com/orgs/langfuse/discussions) 中说明你的用例。你的反馈
能帮助我们了解哪些地方需要更广泛的运行时支持。

| 限制项          | 限制 / 说明                                                                                                                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 语言            | 用 Python 或 TypeScript 编写评估器。在自托管部署中，Python 需要 `aws-lambda` 或 `external` 调度器；`insecure-local` 仅支持 TypeScript/JavaScript。                                                                 |
| TypeScript 语法 | 使用[可擦除的 TypeScript 语法](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-8.html#the---erasablesyntaxonly-option)。类型标注和接口没问题；避免使用 enum、namespace、装饰器和参数属性。 |
| 依赖            | 使用语言标准库（[Python](https://docs.python.org/3/library/index.html) 与 [TS/JS](https://nodejs.org/download/release/latest-v24.x/docs/api/all.html)）。评估器运行时中不提供第三方包。                            |
| 网络访问        | 评估器运行时没有网络出口。把所有必需的数据放在观测或实验上下文中。                                                                                                                                                 |
| 运行时限制      | 评估器必须在 2 秒内完成。                                                                                                                                                                                          |
| 结果结构        | 从 `evaluate` 返回至少一个评分。                                                                                                                                                                                   |
| 源码大小        | 评估器源码保持在 256 KB 以下。                                                                                                                                                                                     |
| 输入大小        | 调度负载（包括源码和选中的变量）保持在 5.5 MB 以下。                                                                                                                                                               |
| 结果大小        | 评估器结果保持在 256 KB 以下。                                                                                                                                                                                     |

## 常见问题

### 如何调试超时错误？

超时通常意味着评估器做的事情超出了 2 秒的运行时限制，或者试图访问网络。网络请求会被运行时拦截，可能表现为超时错误。

要调试这个问题，请在一个小的样例观测上运行评估器，移除网络调用，避免大循环或昂贵的解析，并减少为评估器选中的输入、输出、元数据或实验上下文的量。

### 可以使用第三方包吗？

不可以。代码评估器目前只支持标准库。如果你的评估需要第三方包，请在你自己的基础设施中运行该逻辑，并通过 [Scores via API/SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) 摄取结果。

### 为什么有时不存在实验上下文？

`ctx.experiment` 仅在评估器运行在实验上时存在。对于线上观测评估器，请让代码能够处理 `ctx.experiment` 在 Python 中为 `None`、在 TypeScript 中为 `undefined` 的情况。

### 可以通过 API 或 SDK 创建代码评估器吗？

可以。除了 Langfuse UI，稳定的公开评估器端点接受 `type: "code"` 来创建代码评估器，并可在评估规则中引用它们。请参阅 [Evaluators API 参考](https://api.reference.langfuse.com/#tag/evaluators)。

如果你想在自己的应用或 CI 流水线中运行确定性评估逻辑，请使用 [Scores via API/SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) 把结果评分摄取到 Langfuse。

### 为什么找不到代码评估器执行追踪？

代码评估器执行使用内部环境 `langfuse-code-eval`。内部环境默认在追踪视图中隐藏，因此请按 `environment = langfuse-code-eval` 筛选追踪表格，或者从相关评分打开执行追踪。

### 如何在自托管 Langfuse 上配置代码评估器？

对于自托管部署，请在[代码评估器](https://langfuse.com/self-hosting/configuration/code-evaluators)中配置代码评估器调度器和执行 worker。

唯一的 SDK 要求是基于 OpenTelemetry 的摄取：

- Python SDK v3+（基于 OTel）。如果你使用的是 Python SDK v2，请参阅 [Python v2 → v3 迁移指南](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v2-to-v3)。
- JS/TS SDK v4+（基于 OTel）。如果你使用的是 JS/TS SDK v3，请参阅 [JS/TS v3 → v4 迁移指南](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v3-to-v4)。

[再问一个问题](https://langfuse.com/docs/ask-ai)

## GitHub Discussions

如果在某个运行时限制上遇到问题，或者某项限制阻碍了重要的评估用例，请在 GitHub Discussions 中补充细节。
