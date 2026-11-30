---
title: 用数据集做评估
sidebarTitle: 用数据集做评估
description: 在 Langfuse 数据集上运行你的第一个离线评估，并比较提示词变更。
---

# 用数据集做评估

本指南带你建立数据集、在其上运行实验，并评估结果。这适合在把改动部署到生产之前做评估。如果你还不清楚要评估什么，[选择评估什么](https://langfuse.com/academy/evaluate/choosing-what-to-evaluate)会给你更多帮助。关于数据集与实验如何配合，见[数据集](https://langfuse.com/academy/datasets)和[实验](https://langfuse.com/academy/experiments)。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)

本演练针对[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)：你从 Langfuse 取出数据集，在外部运行你的 agent，再把结果推送到 Langfuse 平台。你也可以[在 UI 中运行提示词实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)、[在 UI 中给追踪评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)，或[在标注队列中审阅条目](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)。

## Agent 安装

安装 [Langfuse Agent Skill](https://github.com/langfuse/skills)，让你的编码 agent 访问 Langfuse 的全部功能。

**让你的编码 agent 来做**

让编码 agent 指向 [GitHub 仓库](https://github.com/langfuse/skills)安装这个 skill，并指示它开始做离线评估。

```txt filename="Agent instruction"
Install the Langfuse Agent Skill from github.com/langfuse/skills
and use it to create a first dataset for this application
with Langfuse.
```

**Langfuse MCP**

_**要求** 一个支持 [MCP skills](https://modelcontextprotocol.io/extensions/skills/overview) 的 MCP 客户端（例如 Claude Code 2.1.331 或更高版本），以及一对项目范围的 API 密钥。_

连接 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#bundled-skills) 以自动加载内置的 skill：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
# EU region
export LANGFUSE_HOST="https://cloud.langfuse.com"
# US region: https://us.cloud.langfuse.com
# Japan region: https://jp.cloud.langfuse.com
# HIPAA region: https://hipaa.cloud.langfuse.com
# Self-hosted: your deployment URL

claude mcp add --transport http langfuse "$LANGFUSE_HOST/api/public/mcp" \
  --header "Authorization: Basic $(printf '%s:%s' "$LANGFUSE_PUBLIC_KEY" "$LANGFUSE_SECRET_KEY" | base64 | tr -d '\n')"
```

其他 MCP 客户端见 [MCP server 设置](https://langfuse.com/docs/api-and-data-platform/features/mcp-server#set-up)。

然后向你的 agent 提问：

```txt filename="Agent instruction"
Set up offline evaluation for this application with Langfuse.
```

**Cursor 插件**

Langfuse 有一个 [Cursor Plugin](https://cursor.com/docs/plugins)，其中已自动包含这个 skill。

[在 Cursor 中安装插件](https://cursor.com/marketplace/langfuse)

然后向你的 agent 提问：

```txt filename="Agent instruction"
Set up offline evaluation for this application with Langfuse.
```

**手动安装**

通过 npm 安装（[skills CLI](https://www.npmjs.com/package/skills)）：

```bash
npx skills add langfuse/skills --skill "langfuse"
```

如果你想直接指定某个 agent：

```bash
npx skills add langfuse/skills --skill "langfuse" --agent "<agent-id>"
```

<Details>
<Summary>你也可以手动克隆这个 skill</Summary>

1. 把仓库克隆到一个稳定的位置

```bash
git clone https://github.com/langfuse/skills.git /path/to/langfuse-skills
```

2. 确认你的 agent 的 skills 目录已存在

```bash
mkdir -p /path/to/<agent-skill-root>/skills
```

3. 为 skill 文件夹建立符号链接

```bash
ln -s /path/to/langfuse-skills/skills/langfuse /path/to/<agent-skill-root>/skills/langfuse
```

</Details>

然后向你的 agent 提问：

```txt filename="Agent instruction"
Set up offline evaluation for this application with Langfuse.
```

## 手动设置

运行实验来测试系统性能涉及三个方面：

- **数据集**：带有输入和预期输出的测试用例
- **实验条件**：你要测试的应用变体或模型调用
- **评估器**：给输出打分的函数

  本指南使用当前的 Langfuse SDK：**Python SDK v5** 和 **JS/TS SDK v6**。两者都使用 Langfuse 基于 OpenTelemetry 的追踪和当前的实验运行器，代码在 Python SDK v4 和 JS/TS SDK v5 下同样可以运行。如果你使用更早的 SDK，见[升级路径](https://langfuse.com/docs/observability/sdk/upgrade-path)（[Python v4 → v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5)、[JS/TS v5 → v6](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6)）。

<Steps>

### 创建项目并获取 API 密钥

1. [创建 Langfuse 账号](https://langfuse.com/cloud)或[自托管 Langfuse](https://langfuse.com/self-hosting)。
2. 创建一个项目，打开 **Settings → API Keys**。
3. 为你的模型提供商创建一个 API 密钥。本示例使用 [OpenAI](https://platform.openai.com/api-keys)。

把密钥设为环境变量：

```bash
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_BASE_URL="https://cloud.langfuse.com"
export OPENAI_API_KEY="sk-..."
```

使用你的 [Langfuse Cloud 数据区域](https://langfuse.com/security/data-regions)或自托管部署对应的 base URL。

### 安装 SDK

**Python SDK**

```bash
pip install langfuse openai
```

**JS/TS SDK**

```bash
# pnpm
pnpm add @langfuse/client @langfuse/openai @langfuse/otel "@opentelemetry/sdk-node@>=0.202.0 <0.300.0" openai tsx

# npm
npm install @langfuse/client @langfuse/openai @langfuse/otel "@opentelemetry/sdk-node@>=0.202.0 <0.300.0" openai tsx
```

### 创建数据集

数据集是一组测试用例的集合。每个条目有一个输入，还可以有一个预期输出，供评估器对比。第一个数据集可以只有少量有代表性的用例；之后随着你弄清楚哪些会失败，再逐步扩充。

下面的示例中，我们添加五个关于旧金山旅游景点的问题。

**Python SDK**

先运行一次这个设置脚本；下一步的实验脚本会复用已存储的数据集。

```python filename="seed_dataset.py"
from langfuse import get_client

langfuse = get_client()
dataset_name = "san-francisco-sites"

langfuse.create_dataset(
    name=dataset_name,
    description="Questions and expected answers about sites in San Francisco",
)

items = [
    {
        "id": "evaluation-quickstart-sf-golden-gate-bridge",
        "input": {
            "question": "Which red-orange suspension bridge connects San Francisco with Marin County?"
        },
        "expected_output": "Golden Gate Bridge",
    },
    {
        "id": "evaluation-quickstart-sf-alcatraz-island",
        "input": {
            "question": "Which island in San Francisco Bay is home to a former federal prison?"
        },
        "expected_output": "Alcatraz Island",
    },
    {
        "id": "evaluation-quickstart-sf-palace-of-fine-arts",
        "input": {
            "question": "Which Beaux-Arts landmark in the Marina District features a rotunda beside a lagoon?"
        },
        "expected_output": "Palace of Fine Arts",
    },
    {
        "id": "evaluation-quickstart-sf-coit-tower",
        "input": {
            "question": "Which Art Deco tower stands on Telegraph Hill?"
        },
        "expected_output": "Coit Tower",
    },
    {
        "id": "evaluation-quickstart-sf-lombard-street",
        "input": {
            "question": "Which San Francisco street is famous for a steep block with eight hairpin turns?"
        },
        "expected_output": "Lombard Street",
    },
]

for item in items:
    langfuse.create_dataset_item(dataset_name=dataset_name, **item)

print(f"Created {dataset_name} with {len(items)} items")
```

运行设置脚本：

```bash
python seed_dataset.py
```

**JS/TS SDK**

先运行一次这个设置脚本；下一步的实验脚本会复用已存储的数据集。

```typescript filename="seed-dataset.ts"
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();
const datasetName = "san-francisco-sites";

const items = [
  {
    id: "evaluation-quickstart-sf-golden-gate-bridge",
    input: {
      question:
        "Which red-orange suspension bridge connects San Francisco with Marin County?",
    },
    expectedOutput: "Golden Gate Bridge",
  },
  {
    id: "evaluation-quickstart-sf-alcatraz-island",
    input: {
      question:
        "Which island in San Francisco Bay is home to a former federal prison?",
    },
    expectedOutput: "Alcatraz Island",
  },
  {
    id: "evaluation-quickstart-sf-palace-of-fine-arts",
    input: {
      question:
        "Which Beaux-Arts landmark in the Marina District features a rotunda beside a lagoon?",
    },
    expectedOutput: "Palace of Fine Arts",
  },
  {
    id: "evaluation-quickstart-sf-coit-tower",
    input: {
      question: "Which Art Deco tower stands on Telegraph Hill?",
    },
    expectedOutput: "Coit Tower",
  },
  {
    id: "evaluation-quickstart-sf-lombard-street",
    input: {
      question:
        "Which San Francisco street is famous for a steep block with eight hairpin turns?",
    },
    expectedOutput: "Lombard Street",
  },
];

async function main() {
  await langfuse.api.datasets.create({
    name: datasetName,
    description: "Questions and expected answers about sites in San Francisco",
  });

  for (const item of items) {
    await langfuse.dataset.createItem({
      datasetName,
      ...item,
    });
  }

  console.log(`Created ${datasetName} with ${items.length} items`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

运行设置脚本：

```bash
npx tsx seed-dataset.ts
```

**Langfuse UI**

在 Langfuse UI 中打开 [**Datasets**](https://cloud.langfuse.com/project/~/datasets)，点击 `+ New dataset`。如果你想在下一步不改脚本就运行示例实验，把它命名为 `san-francisco-sites`。

![新建数据集按钮](https://langfuse.com/images/docs/create_dataset.png)

你可以逐个添加条目、导入 CSV，或从已有追踪中添加用例。在旧金山的示例中，每个条目的 `input` 是一个问题，而 `expected output` 是景点名称。条目数量和输入结构都可以按你的用例自由选择。

**添加条目**

_[视频：手动添加数据集条目](https://static.langfuse.com/docs-videos/dataset-item-create.mp4)：Datasets > san-francisco-sites。点击 “New item”，把问题 “Which Art Deco tower stands on Telegraph Hill?” 填入 Input，把 “Coit Tower” 填入 Expected output，然后点击 “Add to dataset”。该条目会出现在 Items 表格顶部。_

**导入 CSV**

_[视频：从 CSV 导入数据集条目](https://static.langfuse.com/docs-videos/dataset-item-upload.mp4)：空数据集 > “Upload CSV”：选择一个 CSV 文件，然后把 CSV 的 input、expected_output 和 metadata 列拖到 “Map to Dataset Items” 下的 Input、Expected Output 和 Metadata 字段上，再点击 “Import”。这些行会作为数据集条目出现。_

**从追踪中添加**

_[视频：把一次 generation 添加到数据集](https://static.langfuse.com/docs-videos/datasets-add-from-trace.mp4)：追踪详情，选中 generate-reply 这个 generation。在观测头部点击 “Add to” > “Dataset” > support-replies。“Add item to datasets” 对话框会打开，并预填该 generation 的输入，以及作为预期输出的输出；点击 “Add to dataset”。_

关于 CSV 导入、从追踪中添加条目以及数据集版本，见[数据集](https://langfuse.com/docs/evaluation/experiments/datasets)。

通过 SDK 创建条目时，数据集条目 ID 是稳定的，因此用相同 ID 添加条目会更新它，而不会创建重复项。

### 运行实验

SDK 让现有应用逐个处理每个数据集条目。你的应用仍留在自己的环境中，可以访问自己的工具、检索逻辑和依赖。任务函数把每个条目映射为应用的输入，并返回输出供评估。如果你只需要测试提示词 + 模型的组合，也可以[在 UI 中运行提示词实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)。

你仍然可以从 UI 发起 SDK 实验：通过[配置 webhook](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#configure-webhook) 触发外部执行。

下面的示例使用一个小的 `answer_question` / `answerQuestion` 应用函数，让脚本可以直接运行。在你的项目里，把它替换为对现有应用函数的导入，并让任务保持为薄层适配。传入应用需要的全部输入；从你在生产环境使用的同一条代码路径中取得输出用于评估。当输出与预期的景点名称完全一致时，评估器返回 `1`，否则返回 `0`。

**Python SDK**

```python filename="sf_sites.py"
from langfuse import Evaluation, get_client
from langfuse.openai import OpenAI

langfuse = get_client()
client = OpenAI()


def answer_question(question: str):
    # Sample application. Replace with an import of your existing application.
    response = client.responses.create(
        model="gpt-5-mini",
        input=[
            {
                "role": "system",
                "content": "Answer the question about a site in San Francisco.",
            },
            {"role": "user", "content": question},
        ],
    )
    return response.output_text


def application_task(*, item, **kwargs):
    # Adapt the dataset input to your application's function signature.
    return answer_question(item.input["question"])


def exact_match(*, output, expected_output, **kwargs):
    return Evaluation(
        name="exact_match",
        value=1.0 if output == expected_output else 0.0,
    )


try:
    dataset = langfuse.get_dataset("san-francisco-sites")
    result = dataset.run_experiment(
        name="San Francisco sites",
        run_name="San Francisco sites v1",
        description="First prompt for answering questions about San Francisco sites",
        task=application_task,
        evaluators=[exact_match],
    )

    print(result.format())
finally:
    # Required for short-lived processes so all traces reach Langfuse.
    langfuse.flush()
```

运行实验：

```bash
python sf_sites.py
```

**JS/TS SDK**

```typescript filename="sf-sites.ts"
import { LangfuseClient, type Evaluator } from "@langfuse/client";
import { observeOpenAI } from "@langfuse/openai";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { NodeSDK } from "@opentelemetry/sdk-node";
import OpenAI from "openai";

const otelSdk = new NodeSDK({
  spanProcessors: [new LangfuseSpanProcessor()],
});
otelSdk.start();

const langfuse = new LangfuseClient();
const client = observeOpenAI(new OpenAI());

// Sample application. Replace with an import of your existing application.
async function answerQuestion(question: string): Promise<string> {
  const response = await client.responses.create({
    model: "gpt-5-mini",
    input: [
      {
        role: "system",
        content: "Answer the question about a site in San Francisco.",
      },
      { role: "user", content: question },
    ],
  });
  return response.output_text;
}

const exactMatch: Evaluator = async ({ output, expectedOutput }) => ({
  name: "exact_match",
  value: output === expectedOutput ? 1 : 0,
});

async function main() {
  const dataset = await langfuse.dataset.get("san-francisco-sites");

  const result = await dataset.runExperiment({
    name: "San Francisco sites",
    runName: "San Francisco sites v1",
    description:
      "First prompt for answering questions about San Francisco sites",
    task: async (item) => {
      const { question } = item.input as { question: string };
      // Adapt the dataset input to your application's function signature.
      return answerQuestion(question);
    },
    evaluators: [exactMatch],
  });

  console.log(await result.format({ includeItemResults: true }));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  // Required for short-lived processes so all traces reach Langfuse.
  .finally(() => otelSdk.shutdown());
```

运行实验：

```bash
npx tsx sf-sites.ts
```

实验运行器负责并发执行、为每个任务记录追踪、附上评估器评分，并创建一个可以在 Langfuse 中查看和比较的数据集实验。

关于复用确定性检查、比较应用版本并加入 CI 门禁的完整示例，见[评估现有应用](https://langfuse.com/resources/engineering/evaluate-existing-application)。

### 查看结果

终端中格式化后的输出包含实验摘要和数据集实验的链接。你也可以在 Langfuse 中打开 [**Experiments**](https://cloud.langfuse.com/project/~/experiments)。

对每个条目，你可以查看：

- 数据集输入和预期输出
- 模型的响应
- 精确匹配评分
- 被追踪的 OpenAI 调用，包括延迟、token 用量和成本

### 改进提示词并比较

精确匹配是刻意设得很严格的。像 `The answer is Coit Tower.` 这样的回答会得到 `0`，因为它并不完全等于 `Coit Tower`。

把 run 名称改成 `San Francisco sites v2`，并把 system 消息替换为：

```text
Answer the question about a site in San Francisco. Return only the site's official name, with no additional text or punctuation.
```

再次运行脚本。两次运行使用同一个已存储的数据集，所以你可以在 Experiments 视图中并排比较汇总评分和单个输出。

</Steps>

## 常见问题

### 如果数据集已经存在怎么办？

设置脚本会创建数据集，只应运行一次。如果 `san-francisco-sites` 已经存在，跳过创建数据集的那次调用，保留创建条目的循环即可。稳定的条目 ID 让这些调用可以安全重复。

### 为什么实验缺少追踪？

检查你的 Langfuse 环境变量。对 Python，把 `langfuse.flush()` 保留在脚本末尾。对 JS/TS，保留 `otelSdk.shutdown()`，让这个短生命周期的进程在退出前导出所有缓冲的 span。

### 为什么有些精确匹配评分是 0？

打开受影响的条目，把模型输出与预期输出做对比。大小写、多余的词以及标点都会让精确匹配失败。这对确定性的输出契约很有用；当正确性需要语义判断时，改用 [LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)。

[再问一个问题](https://langfuse.com/docs/ask-ai)

## 下一步

- 了解[数据集与数据集版本](https://langfuse.com/docs/evaluation/experiments/datasets)如何支持可复现的测试。
- 不写任务函数，用[通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)来比较提示词和模型。
- 探索完整的[实验运行器 SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)，包括异步评估器、并发和运行级指标。
- 把[实验接入 CI/CD](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd)，在部署前捕获回归。
- [编写可信赖的评估器](https://langfuse.com/academy/evaluate/writing-evaluators)。
- 为你的应用在[代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)、[LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)和人工审阅之间做选择。
