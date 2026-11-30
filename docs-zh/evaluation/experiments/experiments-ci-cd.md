---
title: 在 CI/CD 中运行实验
description: 在 CI 中运行 Langfuse 实验，在上线前拦住变更。
---

# 在 CI/CD 中运行实验

在 CI/CD 流水线中使用 Langfuse 实验，在质量问题上线前就拦住它们。

流程如下：

1. 创建一个 [Langfuse 数据集](https://langfuse.com/docs/evaluation/experiments/datasets)，放入你的测试用例。
2. 用 [Python 或 JS/TS SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) 编写实验，用数据集测试你的应用。
3. 添加[评估器](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#evaluators)，为任务输出打分。
4. 当评分违反阈值时抛出 `RegressionError`。
5. 创建一个 GitHub Actions 工作流，用 [langfuse/experiment-action](https://github.com/langfuse/experiment-action) 运行该脚本。

## 选择发布策略

在编写门禁之前，先决定什么情况应当阻止发布：

| 策略                           | 阻止发布的条件                   | 已知失败                                         |
| ------------------------------ | -------------------------------- | ------------------------------------------------ |
| 每个必需用例都必须通过         | 任一必需用例未达到绝对质量要求   | 在修复前阻止发布，或在评审后从必需集合中显式移除 |
| 任何已批准的通过用例都不得回退 | 在已批准基线中通过的用例现在失败 | 仅当该基线被显式接受时才可保留；允许出现改进     |

你可以组合这些策略：要求关键用例通过，同时保护其余已批准的通过用例不发生回退。缺失的用例、重复的用例 ID、任务失败，以及缺失或无效的评估器结果，都必须让门禁失败，而不能算作通过。

一次失败的运行不会仅因为它是首次或最新一次运行就成为已批准的基线。要显式评审已知失败。如果输入、期望输出、必需用例集合或评估器定义发生变化，先评审并更新基线，再比较发布。把基线产物及其版本标识保存在你的代码仓库中。实现方式见[与已批准的基线比较](#与已批准的基线比较)。

## GitHub Actions 工作流

用你需要的[触发器](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)创建工作流，例如 `pull_request` 或 `release`。
将 action 固定到 [`langfuse/experiment-action` 发布版本](https://github.com/langfuse/experiment-action/releases)中的某个 release。

该 action 默认安装最新的 SDK 版本；只有在你需要特定 SDK 版本时，才设置 `python_sdk_version` 或 `js_sdk_version`。

GitHub Action 要求 Langfuse Python SDK v4.6.0+ 或 JS SDK v5.3.0+。

```yaml title=".github/workflows/langfuse-experiment.yml"
name: Langfuse experiment gate

on:
  # Run the gate for every pull request. Change this to `push`, `release`, or another
  # trigger if you want to run experiments at a different point in your workflow.
  pull_request:

permissions:
  # Required to check out the repository.
  contents: read
  # Required to post or update the experiment result comment on pull requests.
  pull-requests: write
  # Optional: lets the result link to this specific job's logs.
  # Without this permission, the action falls back to the workflow-run URL.
  actions: read

jobs:
  experiment:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6

      # Add this only if your experiments use the Python SDK
      - uses: actions/setup-python@v6
        with:
          python-version: "3.14"

      # Add this only if your experiments use the JS/TS SDK
      - uses: actions/setup-node@v6
        with:
          node-version: "24"

      - uses: langfuse/experiment-action@<release tag>
        with:
          # the credentials for Langfuse
          langfuse_public_key: ${{ secrets.LANGFUSE_PUBLIC_KEY }}
          langfuse_secret_key: ${{ secrets.LANGFUSE_SECRET_KEY }}
          langfuse_base_url: https://cloud.langfuse.com

          # the location of your experiment scripts
          experiment_path: experiments/support-agent-gate

          # the dataset to run the experiment against
          dataset_name: support-agent-regression-set

          # GitHub token so that the action can comment on PRs
          github_token: ${{ github.token }}
```

### 实验定义

该 action 会运行工作流中 `experiment_path` 配置的实验代码。

每个脚本都必须定义 `experiment(context)` 函数，接受 `context` 参数。

该 context 由 GitHub Action 创建，为你处理 CI 相关的初始化：

- 根据 action 输入初始化 Langfuse SDK 客户端
- 从 `dataset_name` 加载数据集条目，并应用 `dataset_version`
- 在 `langfuse.*` 下添加默认元数据，例如 commit SHA、分支、job URL 和操作者。这些值在 Langfuse UI 中可见。

使用 `context.runExperiment`（JS/TS）或 `context.run_experiment`（Python）以这些默认值运行实验。

**Python SDK**

```python title="experiments/support-agent-gate.py"
from langfuse import RunnerContext
from langfuse.api import DatasetItem


# Define a task that calls your agent with each dataset item.
def my_task(item: DatasetItem, **kwargs):
    ...


def experiment(context: RunnerContext):
    return context.run_experiment(
        name="PR gate",
        task=my_task,
    )
```

**JS/TS SDK**

```ts title="experiments/support-agent-gate.ts"
import type { ExperimentTaskParams, RunnerContext } from "@langfuse/client";

// Define a task that calls your agent with each dataset item.
async function myTask(item: ExperimentTaskParams) {
  // ...
}

export async function experiment(context: RunnerContext) {
  return await context.runExperiment({
    name: "PR gate",
    task: myTask,
  });
}
```

向 `context.runExperiment` / `context.run_experiment` 传入显式值，即可覆盖 action 提供的默认值，例如 `data` 或 `metadata`。

### Action 输入与输出

| 输入                           | 是否必需 | 说明                                                                                                                                                                                                                  |
| ------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `langfuse_public_key`          | 是       | SDK 客户端使用的 Langfuse 公钥。将其存为 [GitHub secret](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)。                                                           |
| `langfuse_secret_key`          | 是       | SDK 客户端使用的 Langfuse 私钥。将其存为 [GitHub secret](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)。                                                           |
| `langfuse_base_url`            | 否       | Langfuse 主机地址。默认值为 `https://cloud.langfuse.com`；如果你使用其他 Langfuse 实例，见[区域与自托管 URL](https://langfuse.com/docs/api-and-data-platform/features/public-api#public-api)。                        |
| `experiment_path`              | 是       | 实验脚本文件、包含实验脚本的目录或 glob 模式的路径。支持 Python、TypeScript 和 JavaScript。                                                                                                                           |
| `dataset_name`                 | 否       | 由 action 加载并通过 `RunnerContext` 提供给 SDK 的 Langfuse 数据集。若省略，脚本必须自行提供数据。                                                                                                                    |
| `dataset_version`              | 否       | 可选的时间戳，用于固定数据集版本，让 CI 运行可复现。默认使用最新的数据集版本。                                                                                                                                        |
| `experiment_metadata`          | 否       | 与默认 GitHub 元数据一起添加到实验的额外 `key=value` 元数据。该元数据在 Langfuse UI 中可见。                                                                                                                          |
| `should_fail_on_regression`    | 否       | 当实验抛出 `RegressionError` 时让 CI 任务失败。默认值为 `true`。                                                                                                                                                      |
| `should_fail_on_script_error`  | 否       | 当实验脚本崩溃或抛出非回退错误时让 CI 任务失败。默认值为 `true`。                                                                                                                                                     |
| `should_comment_on_pr`         | 否       | 将实验报告作为拉取请求评论发布或更新。默认值为 `true`。                                                                                                                                                               |
| `python_sdk_version`           | 否       | action 为 `.py` 实验安装的 Langfuse Python SDK 版本。默认值为 `latest`；请使用 v4.6.0 或更高版本。                                                                                                                    |
| `js_sdk_version`               | 否       | action 为 TypeScript 或 JavaScript 实验安装的 `@langfuse/client` 版本。默认值为 `latest`；请使用 v5.3.0 或更高版本。                                                                                                  |
| `should_skip_sdk_installation` | 否       | 当你在该 action 之前自行管理 Python 或 Node 环境时，跳过 SDK 安装。对于 TypeScript 实验，请自行提供 `@langfuse/client`、`@langfuse/tracing`、`@langfuse/otel`、`@opentelemetry/sdk-node` 和 `tsx`。默认值为 `false`。 |
| `github_token`                 | 否       | 用于发布 PR 评论并解析当前 job URL 的 GitHub token。留空则跳过这两项。                                                                                                                                                |

完整的输入参考见 [`langfuse/experiment-action` README](https://github.com/langfuse/experiment-action/blob/main/README.md#inputs)。

| 输出          | 说明                                                    |
| ------------- | ------------------------------------------------------- |
| `result_json` | 供下游工作流步骤使用的规范化 JSON 结果。                |
| `failed`      | 任一实验脚本出错或抛出回退时为 `true`，否则为 `false`。 |

### 在回退时让门禁失败

当结果应当阻止工作流时，抛出 `RegressionError`。下面的示例在平均精确匹配准确率低于阈值时失败。

**Python SDK**

```python title="experiments/support-agent-gate.py"
from langfuse import Evaluation, RegressionError, RunnerContext


THRESHOLD = 0.95


def experiment(context: RunnerContext):
    result = context.run_experiment(
        name="PR gate: support agent",
        task=answer_support_question,
        evaluators=[exact_match],
        run_evaluators=[avg_accuracy],
    )

    accuracy = next(
        (
            evaluation.value
            for evaluation in result.run_evaluations
            if evaluation.name == "avg_accuracy"
        ),
        None,
    )

    if not isinstance(accuracy, (int, float)) or accuracy < THRESHOLD:
        raise RegressionError(
            # Attach the result so the action can include scores in the PR comment and `result_json` output.
            result=result,
            metric="avg_accuracy",
            value=float(accuracy) if isinstance(accuracy, (int, float)) else 0.0,
            threshold=THRESHOLD,
        )

    return result


def answer_support_question(item, **kwargs):
    # Replace this stub with your application logic.
    return item.input["question"]


def exact_match(*, output, expected_output, **kwargs):
    passed = output.strip() == (expected_output or "").strip()
    return Evaluation(
        name="exact_match",
        value=1.0 if passed else 0.0,
        comment="match" if passed else "mismatch",
    )


def avg_accuracy(*, item_results, **kwargs):
    scores = [
        evaluation.value
        for item in item_results
        for evaluation in item.evaluations
        if evaluation.name == "exact_match" and isinstance(evaluation.value, (int, float))
    ]
    return Evaluation(name="avg_accuracy", value=sum(scores) / len(scores) if scores else 0.0)
```

**JS/TS SDK**

```ts title="experiments/support-agent-gate.ts"
import {
  RegressionError,
  type Evaluation,
  type ExperimentTaskParams,
  type RunnerContext,
} from "@langfuse/client";

const THRESHOLD = 0.95;

export async function experiment(context: RunnerContext) {
  const result = await context.runExperiment({
    name: "PR gate: support agent",
    task: answerSupportQuestion,
    evaluators: [exactMatch],
    runEvaluators: [avgAccuracy],
  });

  const accuracy = result.runEvaluations.find(
    (evaluation) => evaluation.name === "avg_accuracy",
  )?.value;

  if (typeof accuracy !== "number" || accuracy < THRESHOLD) {
    throw new RegressionError({
      // Attach the result so the action can include scores in the PR comment and `result_json` output.
      result,
      metric: "avg_accuracy",
      value: typeof accuracy === "number" ? accuracy : 0,
      threshold: THRESHOLD,
    });
  }

  return result;
}

async function answerSupportQuestion(item: ExperimentTaskParams) {
  const { question } = item.input as { question: string };

  // Replace this with your application logic, for example calling your agent.
  return await supportAgent(question);
}

async function supportAgent(question: string) {
  return question;
}

async function exactMatch({
  output,
  expectedOutput,
}: {
  output: string;
  expectedOutput?: string;
}): Promise<Evaluation> {
  const passed = output.trim() === expectedOutput?.trim();
  return { name: "exact_match", value: passed ? 1 : 0 };
}

async function avgAccuracy({
  itemResults,
}: {
  itemResults: Array<{ evaluations: Evaluation[] }>;
}): Promise<Evaluation> {
  const scores = itemResults
    .flatMap((item) => item.evaluations)
    .filter((evaluation) => evaluation.name === "exact_match")
    .map((evaluation) => Number(evaluation.value))
    .filter((score) => Number.isFinite(score));

  return {
    name: "avg_accuracy",
    value: scores.length
      ? scores.reduce((sum, score) => sum + score, 0) / scores.length
      : 0,
  };
}
```

### Action 输出

当提供 `github_token` 且工作流具有 `pull-requests: write` 权限时，该 action 会发布或更新拉取请求评论，包含：

- 每个实验脚本的通过、回退或脚本错误状态
- 运行级评分，例如 `avg_accuracy`
- GitHub Action 运行的链接
- 对于基于数据集的运行，Langfuse 实验对比视图的链接
- 条目输出和条目级评分的精简表格

同样的规范化数据可通过 `result_json` action 输出获取。当后续工作流步骤需要将结果作为产物上传、发送 Slack 通知或提供给其他报告系统时，可使用它。输出 schema 见 [`langfuse/experiment-action` 仓库](https://github.com/langfuse/experiment-action/blob/main/schemas/result-json.v1.schema.json)。

```yaml title=".github/workflows/langfuse-experiment.yml"
- uses: langfuse/experiment-action@<release tag>
  id: experiment
  with:
    # ...

- name: Store experiment result
  if: always()
  env:
    RESULT_JSON: ${{ steps.experiment.outputs.result_json }}
  run: printf '%s' "$RESULT_JSON" > experiment-result.json
```

### 额外的密钥

如果你的实验需要模型提供商的密钥或其他密钥，将其设置为 action 步骤上的环境变量。实验子进程会继承该步骤的环境变量。

```yaml title=".github/workflows/langfuse-experiment.yml"
- uses: langfuse/experiment-action@<release tag>
  env:
    OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
  with:
    langfuse_public_key: ${{ secrets.LANGFUSE_PUBLIC_KEY }}
    langfuse_secret_key: ${{ secrets.LANGFUSE_SECRET_KEY }}
    experiment_path: experiments/support-agent-gate
    dataset_name: support-agent-regression-set
```

你的实验可以在 Python 中通过 `os.environ[...]` 读取这些值，在 TypeScript 和 JavaScript 中通过 `process.env...` 读取。详情见 [`langfuse/experiment-action` README](https://github.com/langfuse/experiment-action/blob/main/README.md#how-do-i-pass-extra-secrets-openai-keys-etc-to-my-experiment)。

## 与已批准的基线比较

聚合阈值可能漏掉新近失败的用例。例如，一个候选实现修复了两个用例、弄坏了一个，平均分反而更高，但被弄坏的那个用例可能是发布阻断项。

在代码仓库中保留一个经过评审的基线产物。从一次完整运行生成它，在[对比实验](https://langfuse.com/docs/evaluation/experiments/compare-experiments)中评审其输出，并通过正常的代码评审来批准变更。保存数据集版本、评估器版本、源运行标识，以及每个用例的通过或失败判定。绝不要自动从被测的候选实现生成已批准的产物。

```json title="experiments/approved-baseline.json"
{
  "run": "reviewed-release-run-id",
  "dataset_version": "2026-07-01T00:00:00Z",
  "evaluator_version": "refund-window-v1",
  "cases": { "standard": true, "sale": false }
}
```

下面的辅助函数使用 [评估现有应用](https://langfuse.com/resources/engineering/evaluate-existing-application)中的 `case_id` 元数据和 `refund_window` 评估器。把示例时间戳和运行 ID 替换为你评审过的那次运行的值。用同一时间戳为候选实现加载数据集。运行实验后把该时间戳传给辅助函数；这会检查门禁使用的是已批准的配置。

**Python SDK**

```python title="experiments/baseline_gate.py"
import json
from datetime import datetime
from pathlib import Path

from langfuse import RegressionError

EVALUATOR_VERSION = "refund-window-v1"


def parse_version(value: str | datetime) -> datetime:
    parsed = (
        datetime.fromisoformat(value.replace("Z", "+00:00"))
        if isinstance(value, str)
        else value
    )
    if parsed.utcoffset() is None:
        raise ValueError("Dataset version must include a timezone")
    return parsed


def check_approved_baseline(result, *, dataset_version: str | datetime):
    baseline = json.loads(Path("experiments/approved-baseline.json").read_text())
    if (
        parse_version(baseline["dataset_version"])
        != parse_version(dataset_version)
        or baseline["evaluator_version"] != EVALUATOR_VERSION
    ):
        raise ValueError(
            "Dataset or evaluator version differs from the approved baseline"
        )
    approved = baseline["cases"]
    if not approved or any(type(value) is not bool for value in approved.values()):
        raise ValueError("Baseline must contain reviewed boolean verdicts")

    current = {}
    for row in result.item_results:
        item = row.item
        metadata = item.get("metadata") if isinstance(item, dict) else item.metadata
        case_id = (metadata or {}).get("case_id")
        scores = [e.value for e in row.evaluations if e.name == "refund_window"]
        if (
            not isinstance(case_id, str)
            or case_id in current
            or len(scores) != 1
            or scores[0] not in (0, 1)
        ):
            raise ValueError("Incomplete, duplicate, or invalid case result")
        current[case_id] = scores[0] == 1
    if current.keys() != approved.keys():
        raise ValueError("Candidate and baseline contain different cases")

    regressions = [
        case_id for case_id in approved if approved[case_id] and not current[case_id]
    ]
    if regressions:
        print("Newly failing cases:", ", ".join(regressions))
        raise RegressionError(
            result=result,
            metric="newly_failing_cases",
            value=float(len(regressions)),
            threshold=0.0,
        )
```

从实验入口调用 `check_approved_baseline(result, dataset_version=version)`，在返回 `result` 之前。这里的 `version` 是用于获取候选数据集、带时区的 `datetime` 或 ISO 时间戳。每当评分逻辑变化时都要递增 `EVALUATOR_VERSION`，并在使用新基线前评审它。

**JS/TS SDK**

```typescript title="experiments/baseline-gate.ts"
import { readFileSync } from "node:fs";
import { RegressionError, type ExperimentResult } from "@langfuse/client";

const EVALUATOR_VERSION = "refund-window-v1";

export function checkApprovedBaseline(
  result: ExperimentResult,
  datasetVersion: string,
) {
  const baseline = JSON.parse(
    readFileSync("experiments/approved-baseline.json", "utf8"),
  );
  if (
    !Number.isFinite(Date.parse(datasetVersion)) ||
    Date.parse(baseline.dataset_version) !== Date.parse(datasetVersion) ||
    baseline.evaluator_version !== EVALUATOR_VERSION
  ) {
    throw new Error(
      "Dataset or evaluator version differs from the approved baseline",
    );
  }
  const approved = baseline.cases as Record<string, boolean>;
  if (
    !approved ||
    Object.keys(approved).length === 0 ||
    Object.values(approved).some((value) => typeof value !== "boolean")
  ) {
    throw new Error("Baseline must contain reviewed boolean verdicts");
  }

  const current = new Map<string, boolean>();
  for (const row of result.itemResults) {
    const metadata = row.item.metadata as { case_id?: unknown } | undefined;
    const caseId = metadata?.case_id;
    const scores = row.evaluations.filter((e) => e.name === "refund_window");
    if (
      typeof caseId !== "string" ||
      current.has(caseId) ||
      scores.length !== 1 ||
      (scores[0].value !== 0 && scores[0].value !== 1)
    ) {
      throw new Error("Incomplete, duplicate, or invalid case result");
    }
    current.set(caseId, scores[0].value === 1);
  }
  if (
    current.size !== Object.keys(approved).length ||
    Object.keys(approved).some((id) => !current.has(id))
  ) {
    throw new Error("Candidate and baseline contain different cases");
  }

  const regressions = Object.keys(approved).filter(
    (id) => approved[id] && !current.get(id),
  );
  if (regressions.length) {
    console.error("Newly failing cases:", regressions.join(", "));
    throw new RegressionError({
      result,
      metric: "newly_failing_cases",
      value: regressions.length,
      threshold: 0,
    });
  }
}
```

从实验入口调用 `checkApprovedBaseline(result, version)`，在返回 `result` 之前。这里的 `version` 是用于获取候选数据集的 ISO 时间戳。每当评分逻辑变化时都要递增 `EVALUATOR_VERSION`，并在使用新基线前评审它。

该示例把此前所有通过的用例都视为受保护。如果只有一部分属于发布关键用例，就把这个经过评审的子集显式存到基线策略中。把聚合阈值保留为额外检查。

缺失的评估、重复的标识和变化的用例集合会抛出脚本错误；新近失败的用例会抛出 `RegressionError`。保持 `should_fail_on_script_error` 和 `should_fail_on_regression` 都启用。失败的评估器不能悄悄从分母中消失，让运行结果看起来更好。

## 其他 CI/CD 系统

在 Pytest 或 Vitest 中保留你现有的应用和评分逻辑。这些示例加载本地 JSON 用例、调用你的应用、把其输出和检查结果发布到 Langfuse，并要求每个用例都通过。它们不需要托管数据集，也不需要单独的 LLM 评审器。

配置 [Langfuse 凭证和 SDK 依赖](https://langfuse.com/resources/engineering/evaluate-existing-application#setup)。把应用和评分逻辑的导入替换为你自己的模块。这里的 `run_application(input)` / `runApplication(input)` 返回非空输出，`grade(output, expected_output)` 返回布尔值。如果你的测试套件使用 `run_checks()`，把其中具名的检查改造成评估器结果，并要求每个必需检查都存在且通过。

用以下格式保存用例，并在各次发布之间保持 ID 稳定：

```json title="cases.json"
[
  {
    "id": "standard-refund",
    "input": { "question": "What is the standard refund window?" },
    "expected_output": { "refund_days": 30 }
  }
]
```

把 `APP_VERSION` 设为被测的应用提交或发布版本。这些示例会计算用例文件的哈希并记录评分逻辑版本；每当评分逻辑变化时更新该版本。应用可以按其自身配置发起模型调用。若要在不重新调用应用或评分逻辑的情况下发布已完成的运行，见[发布已保存的检查结果](https://langfuse.com/resources/engineering/evaluate-existing-application#saved-check-results)。

**Python SDK**

```python title="test_application_experiment.py"
import hashlib
import json
import os
from pathlib import Path

from langfuse import Evaluation, get_client
from my_app import run_application  # Replace with your application's import.
from my_checks import grade  # Reuse your existing boolean grader.


def test_application_checks():
    case_file = Path("cases.json").read_bytes()
    cases = json.loads(case_file)
    ids = [case["id"] for case in cases]
    assert ids and all(ids) and len(set(ids)) == len(ids), "Invalid case IDs"

    def task(*, item, **kwargs):
        return run_application(item["input"])

    def evaluator(*, output, expected_output, **kwargs):
        passed = grade(output, expected_output)
        if type(passed) is not bool:
            raise ValueError("grade must return a boolean")
        return Evaluation(name="existing_checks", value=int(passed))

    langfuse = get_client()
    try:
        result = langfuse.run_experiment(
            name="Application checks",
            data=[{
                "input": case["input"],
                "expected_output": case["expected_output"],
                "metadata": {"case_id": case["id"]},
            } for case in cases],
            task=task,
            evaluators=[evaluator],
            metadata={
                "application_version": os.environ["APP_VERSION"],
                "cases_sha256": hashlib.sha256(case_file).hexdigest(),
                "evaluator_version": "existing-checks-v1",
            },
        )
        print(result.format())  # Includes the experiment link.
        returned_ids = [item.item["metadata"]["case_id"] for item in result.item_results]
        assert sorted(returned_ids) == sorted(ids), "Incomplete results"
        for item in result.item_results:
            assert item.output is not None, "Missing application output"
            scores = [e for e in item.evaluations if e.name == "existing_checks"]
            assert len(scores) == 1 and scores[0].value == 1, (
                f"Failed or missing check: {item.item['metadata']['case_id']}"
            )
    finally:
        langfuse.flush()
```

在安装 Pytest 后运行 `pytest -s test_application_experiment.py`。`-s` 标志让实验链接在 CI 日志中保持可见。

**JS/TS SDK**

```typescript title="test/application-experiment.test.ts"
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { LangfuseClient } from "@langfuse/client";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { runApplication } from "../src/app"; // Replace with your application's import.
import { grade } from "../src/checks"; // Reuse your existing boolean grader.

it("passes every required application check", async () => {
  const caseFile = readFileSync("cases.json");
  const cases: { id: string; input: unknown; expected_output: unknown }[] =
    JSON.parse(caseFile.toString("utf8"));
  const ids = cases.map((item) => item.id);
  expect(ids.length).toBeGreaterThan(0);
  expect(ids.every(Boolean)).toBe(true);
  expect(new Set(ids).size).toBe(ids.length);
  const applicationVersion = process.env.APP_VERSION;
  if (!applicationVersion) throw new Error("Set APP_VERSION");

  const otel = new NodeSDK({ spanProcessors: [new LangfuseSpanProcessor()] });
  otel.start();
  try {
    const langfuse = new LangfuseClient();
    const result = await langfuse.experiment.run({
      name: "Application checks",
      data: cases.map((item) => ({
        input: item.input,
        expectedOutput: item.expected_output,
        metadata: { case_id: item.id },
      })),
      task: async (item) => runApplication(item.input),
      evaluators: [async ({ output, expectedOutput }) => {
        const passed = await grade(output, expectedOutput);
        if (typeof passed !== "boolean") throw new Error("grade must return a boolean");
        return { name: "existing_checks", value: Number(passed) };
      }],
      metadata: {
        application_version: applicationVersion,
        cases_sha256: createHash("sha256").update(caseFile).digest("hex"),
        evaluator_version: "existing-checks-v1",
      },
    });
    console.log(await result.format()); // Includes the experiment link.
    expect(result.itemResults.map((item) =>
      (item.item.metadata as { case_id: string }).case_id,
    ).sort())
      .toEqual([...ids].sort());
    for (const item of result.itemResults) {
      expect(item.output).not.toBeNull();
      expect(item.output).not.toBeUndefined();
      const scores = item.evaluations.filter((score) => score.name === "existing_checks");
      expect(scores).toHaveLength(1);
      expect(scores[0].value).toBe(1);
    }
  } finally {
    await otel.shutdown();
  }
}, 60_000); // Adjust for the runtime of your application and case set.
```

在安装 Vitest 后运行 `npx vitest run test/application-experiment.test.ts`。

这些断言实现了 **每个必需用例都必须通过** 策略。对于显式接受部分失败的测试套件，改用[已批准的基线门禁](#与已批准的基线比较)。一个期待门禁断言抛出的测试，会把真实回退变成通过的 CI 任务。
