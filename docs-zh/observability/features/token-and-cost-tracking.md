---
title: token 与成本追踪
description: Langfuse 会追踪各类模型（包括 OpenAI、Anthropic、Google 等）LLM generation 的用量与成本。你随时可以添加自己的模型。
sidebarTitle: token 与成本追踪
---

# 模型用量与成本追踪

Langfuse 会追踪应用中每次 LLM 调用的用量与成本，让你可以按模型、按用例、按时间监控支出。

![Langfuse 中的成本追踪仪表盘，展示按模型划分的成本、成本随时间的变化，
  以及按成本排名的前几位用户和
  用例](https://langfuse.com/images/docs/cost-tracking-dashboard.png)

对大多数用户来说，成本追踪开箱即用。Langfuse 内置了 OpenAI、Anthropic 和 Google 热门模型的价格，多数[集成](https://langfuse.com/integrations)会自动捕获用量与成本，因此大多数情况下你无需做任何配置。

## 你可以用成本数据做什么

追踪到用量与成本后，你可以让这些数据发挥作用：

- **[创建仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)：** 按模型、标签或用户监控成本。
- **[设置告警](https://langfuse.com/docs/observability/features/alerts)：** 支出超过阈值时自动收到通知。
- **[使用 Metrics API 查询](https://langfuse.com/docs/metrics/features/metrics-api)：** 按应用类型、用户或标签筛选，获取聚合的用量与成本，用于分析、计费和限流。

## 成本追踪的工作原理

对每次 LLM generation，Langfuse 记录两项内容，两者都按**用量类型（usage type）**拆分（例如 `input` 和 `output`，或 `cached_tokens`、`audio_tokens` 这类因提供商而异的更细类型）：

- **用量明细（Usage details）**：各用量类型消耗的单位数
- **成本明细（Cost details）**：各用量类型的美元成本

  ![Langfuse 界面中的模型成本
拆分](https://langfuse.com/images/docs/costs-and-usage-example.png)

两者都记录在[类型](https://langfuse.com/docs/observability/features/observation-types)为 `generation` 和 `embedding` 的观测上。用量必须摄取，而成本可以有两种来源：

- [**摄取（Ingested）**](#手动摄取用量与成本)：你通过 API、SDK 或集成发送 LLM 响应中的用量与成本。
- [**推断（Inferred）**](#模型定义与价格)：Langfuse 根据提交的用量和 generation 的 `model` 参数，使用保存各用量类型价格的模型定义来计算成本。Langfuse 内置了 OpenAI、Anthropic 和 Google 热门模型的定义，你也可以[添加自己的定义](#添加自定义模型定义)。

两者都可用时，**摄取的成本优先于**推断的成本：

```mermaid
flowchart LR
  A[Ingested Observation]
  B["Usage (tokens or other unit)"]
  C["Cost (in USD)"]
  A --> D{Includes usage?}
  D -->|Yes| B
  D -->|No| E[Usage unavailable]
  A --> F{Includes cost?}
  F -->|Yes| C
  F -->|No| G{Usage and model prices available?}
  G -->|Yes| H(Multiply usage by price) --> C
  G -->|No| I[Cost unavailable]
  B --> G
```

## 模型定义与价格

当成本未被直接摄取时，Langfuse 会推断它。generation 的 `model` 参数会与**模型定义**匹配，模型定义保存了各用量类型的价格。随后 Langfuse 用这些价格乘以观测的用量来计算成本。这对响应中不包含成本的模型提供商或自托管模型尤其有用。

Langfuse 内置了**一份预定义的热门模型列表**，包括 **OpenAI、Anthropic、Google**。查看[完整列表](https://cloud.langfuse.com/project/~/models)（需要登录）。

你可以在 **Project Settings > Models** 中管理价格，为单个项目添加[自定义模型定义](#添加自定义模型定义)，或添加[组织范围的模型定义](#组织级模型定义)，也可以通过 [GitHub](https://langfuse.com/issue) 申请官方支持新模型。

![Langfuse 项目设置中的模型定义表格，展示匹配
  模式和各单位的价格](https://langfuse.com/images/docs/model-definitions-settings.jpg)

### 默认价格何时更新

默认价格随每个 Langfuse 版本一起提供。[每日审计](https://github.com/langfuse/langfuse/actions/workflows/model-price-audit.yml)会检查提供商官方文档，并在价格、价格档位或有新的大版本模型需要变更时提交一个 pull request。参见[该审计如何工作](#langfuse-如何保持默认模型价格最新)。

- **Langfuse Cloud** 随每个版本获得更新后的默认价格。
- **自托管**部署使用其运行版本所附带的默认价格。当你[升级](https://langfuse.com/self-hosting/upgrade)到包含新价格的版本时，这些价格才会更新。若要为你版本中未包含的模型定价，或使用自己的费率，请添加[自定义模型定义](#添加自定义模型定义)或[直接摄取成本](#手动摄取用量与成本)。

更新后的价格适用于更新之后摄取的 generation。已存储的 generation 保留摄取时计算出的成本。

### 用量

用量必须由你的集成提交，或[手动摄取](#手动摄取用量与成本)。

Langfuse 不再根据输入和输出估算 token 数量。如果既未提交用量也未提交成本，就不会计算成本。原因和后续步骤见 [tokenization 停止公告](https://langfuse.com/changelog/2026-11-06-retiring-tokenization)。

### 成本

模型定义包含各用量类型的价格。用量类型必须与 generation 的 `usage_details` 对象中的键完全一致。

如果 (1) 摄取了用量，(2) 且有匹配的模型定义包含价格，Langfuse 会在摄取时为已摄取的 generation 自动计算成本。

### 添加自定义模型定义

你可以灵活地向 Langfuse 添加自己的模型定义（包括[价格档位](#价格档位)）。这对不在 Langfuse 维护列表中的自托管或微调模型尤其有用。

**Langfuse UI**

要在 Langfuse UI 中添加自定义模型定义，你可以点击模型名称旁的「+」号，或进入 **Project Settings > Models** 添加新的模型定义。

然后添加各 token 类型的价格并保存模型定义。此后所有使用该模型且提交了用量的**新追踪**都会推断出成本。

_[视频：从 generation 添加自定义模型价格](https://static.langfuse.com/docs-videos/2025-10-20-custom-model-definition-169.mp4)：模型为 grok-4-fast 的 generation 追踪详情，显示「no cost」。点击 generation 头部中的模型徽标，打开「Create Model」对话框，其中已预填模型名称、匹配模式和用量类型。输入 input 和 output 的单价，查看价格预览，然后点击「Submit」。Langfuse 会在 Project Settings > Models 下打开这个新模型。_

**API**

模型定义也可以通过 [Models API](https://api.reference.langfuse.com/#tag/models) 以编程方式管理：

```bash
GET    /api/public/models
POST   /api/public/models
GET    /api/public/models/{id}
PUT    /api/public/models/{id}
DELETE /api/public/models/{id}
```

每个模型都包含一个 `scope`（`PROJECT`、`ORGANIZATION` 或 `LANGFUSE`）；此处只能修改 `PROJECT` 模型。要以编程方式管理组织模型，请使用 [Organization Models API](https://api.reference.langfuse.com/#tag/organizationmodels)。

### 组织级模型定义

在 **Organization Settings > Models** 中为所有项目统一定义模型，或通过 [Organization Models API](https://api.reference.langfuse.com/#tag/organizationmodels) 配合[组织范围的 API 密钥](https://langfuse.com/docs/administration/scim-and-org-api)管理它们。除非项目定义了匹配的项目模型，否则每个项目都会继承这些定义（见[模型解析](#模型解析)）。

- **克隆与覆盖：** 在 Langfuse 默认模型上使用 **Clone to organization** 从其价格开始，或在 **Project Settings > Models** 中使用 **Clone to project** 为一个项目覆盖组织模型。模式匹配的现有项目模型在被删除之前仍然优先。
- **Overridden 标签与摄取：** **Overridden** 标签只比较模型名称，而摄取时匹配正则表达式模式。
- **Test Model Match：** 在组织页面上，它只针对组织模型和 Langfuse 默认模型进行测试；在项目内部，项目模型仍可能优先。
- **权限与审计：** 由组织的 Owner 和 Admin 管理（[RBAC](https://langfuse.com/docs/administration/rbac#reading-scopes)），变更记录在[审计日志](https://langfuse.com/docs/administration/audit-logs)中。

### 模型解析

当成本未被[直接摄取](#手动摄取用量与成本)时，Langfuse 会将 generation 的 `model` 值与每个定义的**匹配模式**（Postgres 正则）进行匹配。

```mermaid
flowchart TD
  A["Generation: model name and usage"] --> P{"Matches a project<br/>model's pattern?"}
  P -->|Yes| PM[Project model]
  P -->|No| O{"Matches an organization<br/>model's pattern?"}
  O -->|Yes| OM[Organization model]
  O -->|No| L{"Matches a Langfuse<br/>model's pattern?"}
  L -->|Yes| LM[Langfuse model]
  L -->|No| N[No inferred cost]
  PM --> T["Select the pricing tier"]
  OM --> T
  LM --> T
  T --> C["Cost = usage x tier price,<br/>per usage type"]
```

- **层级优先于具体程度：** 项目 > 组织 > Langfuse。像 `(?i)^gpt-4o` 这样宽泛的项目模式也会匹配到 `gpt-4o-mini`，即使某个 Langfuse 默认模型能精确匹配它。
- **同层级平局：** 起始日期最新的胜出（无日期的模型排在最后），其次是最近更新的模型。起始日期只是排序键，不会与 generation 的时间戳比较。
- **不跨定义回退：** Langfuse 只从胜出的模型中选择一个[价格档位](#档位匹配的工作方式)。该档位中缺失的用量类型保持未定价，即使更低层级定义了它们。

**示例：** 某组织定义了 `gpt-4o`（`(?i)^(openai/)?(gpt-4o)$`），项目 B 用 `(?i)^gpt-4o` 定义了一个项目模型。

| 摄取的 `model` | 项目 A（无项目模型）   | 项目 B             |
| -------------- | ---------------------- | ------------------ |
| `gpt-4o`       | 组织级 `gpt-4o`        | 项目模型           |
| `gpt-4o-mini`  | Langfuse `gpt-4o-mini` | 项目模型           |
| `my-local-llm` | 无匹配，不推断成本     | 无匹配，不推断成本 |

### 价格档位

部分模型提供商会根据上下文长度或请求属性收取不同费率。例如，Anthropic 的 Claude Sonnet 4.5 和 Google 的 Gemini 2.5 Pro 在输入 token 超过 200K 时适用更高的价格，而 [OpenAI Fast mode](https://developers.openai.com/api/docs/guides/fast-mode) 根据请求的 `service_tier` 收取额外费用。

Langfuse 支持模型的**价格档位**，可跨用量阈值、模型参数和元数据准确计算成本。

#### 档位匹配的工作方式

每个模型可以有多个价格档位，每个档位包含：

| 字段       | 描述                                              |
| ---------- | ------------------------------------------------- |
| **名称**   | 一个描述性名称（如「Standard」「Large Context」） |
| **优先级** | 评估顺序（0 保留给默认档位）                      |
| **条件**   | 决定该档位何时适用的规则                          |
| **价格**   | 该档位下各用量类型的成本                          |

计算成本时，Langfuse 按优先级顺序评估档位（默认档位除外）。使用第一个条件满足的档位。如果没有条件档位匹配，则应用默认档位。

每个条件选择以下来源之一：

| 来源         | 匹配方式                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| **用量明细** | 用正则匹配用量明细的键，对其值求和，并将结果与 `gt`、`gte`、`lt`、`lte`、`eq` 或 `neq` 比较。你还可以控制键模式是否区分大小写。 |
| **模型参数** | 将顶层模型参数键与一个或多个精确值匹配。                                                                                        |
| **元数据**   | 将顶层元数据键与一个或多个精确值匹配。                                                                                          |

对于模型参数和元数据，在价格档位编辑器中选择来源，输入**顶层键**，并添加以逗号分隔的精确值。字符串、数字和布尔值都按字符串比较。不支持嵌套路径和非原始值。当一个档位有多个条件时，必须全部匹配。

示例：

**Claude Sonnet 大上下文档位**

Claude Sonnet 4.5 的「Large Context」档位有一个条件：`input > 200000`，表示当所有匹配模式「input」的用量明细之和超过 200,000 token 时适用。

**OpenAI Fast mode**

OpenAI Fast mode 的各档位将顶层模型参数 `service_tier` 与 `fast` 或 `priority` 匹配。对 GPT-5.6 模型，该条件与输入 token 阈值组合，用于区分 Standard/Fast 以及短上下文/长上下文价格。

### 常见问题

#### Langfuse 如何保持默认模型价格最新？

Langfuse 在开源仓库中维护其[默认模型定义](https://github.com/langfuse/langfuse/blob/main/worker/src/constants/default-model-prices.json)。[每日自动审计](https://github.com/langfuse/langfuse/actions/workflows/model-price-audit.yml)会检查提供商官方来源，留意价格、价格档位、用量键映射的变化以及新发布的大版本模型。

该审计遵循证据优先的流程：

1. 核对模型 ID、价格、单位、用量键和价格档位是否与提供商官方文档一致。
2. 只有当提供商证据能在 Langfuse 中安全表示时，才做针对性的修改。不确定的发现会被报告，但不改动默认值。
3. 校验价格数据以及任何已更改的模型匹配模式。
4. 需要更改时，提交一个 pull request。

该流程在不依赖第三方价格聚合器的情况下保持默认定义最新。获批的更改会随下一个 Langfuse 版本发布。关于 Langfuse Cloud 和自托管部署如何获取这些更新，参见[默认价格何时更新](#默认价格何时更新)。

#### 为什么 Langfuse 不再根据输入和输出估算 token 用量？

基于文本的 token 估算在推理模型和缓存 token 定价下可能产生错误的成本。

Langfuse 不再为任何模型估算 token 用量。成本追踪需要提交用量或成本。请使用能捕获提供商用量的[集成](https://langfuse.com/integrations)，或[手动摄取用量或成本](#手动摄取用量与成本)。

[再问一个问题](https://langfuse.com/docs/ask-ai)

<span id="ingest-usage-and-cost-manually" />

## 手动摄取用量与成本

虽然 Langfuse 会自动追踪这些数据（如果意外没有追踪，请在 GitHub 上提交 [issue](https://langfuse.com/issue)），但某些情况下你可能想自己摄取，例如 Langfuse 无法定价的自定义或自托管模型、私有定价，或你希望原样记录提供商给出的精确计数。

**Python SDK**

```python
from langfuse import get_client
import anthropic

langfuse = get_client()
anthropic_client = anthropic.Anthropic()

with langfuse.start_as_current_observation(
    as_type="generation",
    name="anthropic-completion",
    model="claude-3-opus-20240229",
    input=[{"role": "user", "content": "Hello, Claude"}]
) as generation:
    response = anthropic_client.messages.create(
        model="claude-3-opus-20240229",
        max_tokens=1024,
        messages=[{"role": "user", "content": "Hello, Claude"}]
    )

    generation.update(
        output=response.content[0].text,
        usage_details={
            "input": response.usage.input_tokens,
            "output": response.usage.output_tokens,
            "cache_read_input_tokens": response.usage.cache_read_input_tokens
            # "total": int,  # if not set, it is derived as the sum of all usage types
        },
        # Optionally, also ingest USD cost. Alternatively, infer it via a model definition in Langfuse.
        cost_details={
            # Here we assume the input and output cost are 1 USD each and half the price for cached tokens.
            "input": 1,
            "cache_read_input_tokens": 0.5,
            "output": 1,
            # "total": float, # if not set, it is derived as the sum of all usage types
        }
    )
```

**JS/TS SDK**

```ts /usageDetails/, /costDetails/
import { startObservation } from "@langfuse/tracing";

const generation = startObservation(
  "llm-call",
  {
    model: "gpt-4",
    input: [{ role: "user", content: "What is the capital of France?" }],
  },
  { asType: "generation" }
);

// ... LLM call logic ...

generation.update({
  usageDetails: {
    input: 10,
    output: 5,
    cache_read_input_tokens: 2,
    some_other_token_count: 10,
    total: 27, // optional, it is derived as the sum of all usage types
  },
  costDetails: {
    // Optional. If omitted, cost is inferred from a model definition.
    input: 1,
    output: 1,
    cache_read_input_tokens: 0.5,
    some_other_token_count: 1,
    total: 3.5,
  },
  output: { content: "The capital of France is Paris." },
});

generation.end();
```

<Details>
<Summary>使用 SDK 附加用量与成本的其他方式</Summary>

你可以在任何观测方式中设置 `usage_details` 和 `cost_details`，不只是手动创建的 generation。

**Python SDK**

使用 `@observe()` 装饰器时：

```python
from langfuse import observe, get_client
import anthropic

langfuse = get_client()
anthropic_client = anthropic.Anthropic()

@observe(as_type="generation")
def anthropic_completion(**kwargs):
  # optional, extract some fields from kwargs
  kwargs_clone = kwargs.copy()
  input = kwargs_clone.pop('messages', None)
  model = kwargs_clone.pop('model', None)
  langfuse.update_current_generation(
      input=input,
      model=model,
      metadata=kwargs_clone
  )

  response = anthropic_client.messages.create(**kwargs)

  langfuse.update_current_generation(
      usage_details={
          "input": response.usage.input_tokens,
          "output": response.usage.output_tokens,
          "cache_read_input_tokens": response.usage.cache_read_input_tokens
        },
      cost_details={
          "input": 1,
          "cache_read_input_tokens": 0.5,
          "output": 1,
      }
  )

  # return result
  return response.content[0].text

@observe()
def main():
  return anthropic_completion(
      model="claude-3-opus-20240229",
      max_tokens=1024,
      messages=[
          {"role": "user", "content": "Hello, Claude"}
      ]
  )

main()
```

**JS/TS SDK**

使用上下文管理器时：

```ts /usageDetails/, /costDetails/
import { startActiveObservation, startObservation } from "@langfuse/tracing";

await startActiveObservation("context-manager", async (span) => {
  span.update({
    input: { query: "What is the capital of France?" },
  });

  const generation = startObservation(
    "llm-call",
    {
      model: "gpt-4",
      input: [{ role: "user", content: "What is the capital of France?" }],
    },
    { asType: "generation" }
  );

  // ... LLM call logic ...

  generation.update({
    usageDetails: { input: 10, output: 5, total: 15 },
    costDetails: { input: 1, output: 1, total: 2 },
    output: { content: "The capital of France is Paris." },
  });

  generation.end();
});
```

使用 `observe` 包装器时：

```ts /usageDetails/, /costDetails/
import { observe, updateActiveObservation } from "@langfuse/tracing";

async function fetchData(source: string) {
  updateActiveObservation(
    {
      usageDetails: { input: 10, output: 5, total: 15 },
      costDetails: { input: 1, output: 1, total: 2 },
    },
    { asType: "generation" }
  );

  // ... logic to fetch data
  return { data: `some data from ${source}` };
}

const tracedFetchData = observe(fetchData, {
  name: "observe-wrapper",
  asType: "generation",
});

const result = await tracedFetchData("API");
```

你也可以稍后通过 `generation.update()` 更新用量与成本。

</Details>

### 用量类型是互斥的桶

Langfuse 将 `usage_details` 中的每个键视为独立、不重叠的桶：每个 token 必须且只能计入一个键。这意味着

- `input` 不包含任何 `input_*` 值（例如 `input_cached_tokens`）
- `output` 不包含任何 `output_*` 值（例如 `output_reasoning_tokens`）

`total` 是各桶之和，本身不是桶。

如果桶有重叠，用量和推断的成本会被重复计算，Langfuse 中显示的成本会高于提供商实际收取的费用。直接摄取的 `cost_details` 不受影响。

有些提供商的计数是包含式的。例如，OpenAI 的输入计数包含缓存 token。**包含式计数必须在存储前转换为互斥的桶。**

例如，一个 OpenAI 风格的响应有 17,903 个 prompt token（其中 17,817 个是缓存命中）和 188 个 completion token：

| 提供商报告（包含式）                              | 在 Langfuse 中存储（互斥）   |
| ------------------------------------------------- | ---------------------------- |
| `prompt_tokens: 17903`                            | `input: 86`                  |
| `prompt_tokens_details: { cached_tokens: 17817 }` | `input_cached_tokens: 17817` |
| `completion_tokens: 188`                          | `output: 188`                |
| `total_tokens: 18091`                             | `total: 18091`               |

#### Langfuse 何时规范化用量

| 用量来源                                                                                                      | 处理方式                                                       |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Langfuse 集成和 SDK 包装器，例如 [OpenAI 包装器](https://langfuse.com/integrations/model-providers/openai-py) | 自动规范化                                                     |
| OpenTelemetry `gen_ai.usage.*` 或 `llm.token_count.*`                                                         | 缓存读取和写入会从 `input` 中减去                              |
| [OpenAI 用量 schema](#与-openai-的兼容性)                                                                     | 仅当包含 OpenAI 用量字段时才规范化；额外的键会让它成为扁平用量 |
| 扁平的 `usage_details` / `usageDetails`，包括 `langfuse.observation.usage_details`                            | 原样存储；值必须已经是互斥的                                   |

### 与 OpenAI 的兼容性

为更好地兼容 OpenAI，你也可以使用 OpenAI Usage schema。Langfuse 会将其字段映射到自己的用量类型：

| OpenAI 字段                   | Langfuse 用量类型 |
| ----------------------------- | ----------------- |
| `prompt_tokens`               | `input`           |
| `completion_tokens`           | `output`          |
| `total_tokens`                | `total`           |
| `prompt_tokens_details.*`     | `input_*`         |
| `completion_tokens_details.*` | `output_*`        |

由于 OpenAI 以包含式报告明细计数，Langfuse 会分别从 `input` 和 `output` 中减去它们，使存储的桶[互斥](#用量类型是互斥的桶)。

schema 识别很严格：用量对象必须**只**包含下面列出的 OpenAI 用量字段。如果包含任何额外的键（例如某些网关会追加一个 `cost` 字段），它不会被识别为 OpenAI 风格的用量，而是原样存储为[扁平键](#用量类型是互斥的桶)，既不做映射，也不做减法。

**Python SDK**

```python
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(
    as_type="generation",
    name="openai-style-generation",
    model="gpt-4o"
) as generation:
    # Simulate LLM call
    # response = openai_client.chat.completions.create(...)

    generation.update(
        usage_details={
            # usage (OpenAI-style schema)
            "prompt_tokens": 10,
            "completion_tokens": 25,
            "total_tokens": 35,
            "prompt_tokens_details": {
                "cached_tokens": 5,
                "audio_tokens": 2,
            },
            "completion_tokens_details": {
                "reasoning_tokens": 15,
            },
        }
    )
```

**JS/TS SDK**

```ts
import { startObservation } from "@langfuse/tracing";

const generation = startObservation(
  "openai-style-generation",
  {
    model: "gpt-4o",
    usageDetails: {
      // usage (OpenAI-style schema)
      prompt_tokens: 10,
      completion_tokens: 25,
      total_tokens: 35,
      prompt_tokens_details: {
        cached_tokens: 5,
        audio_tokens: 2,
      },
      completion_tokens_details: {
        reasoning_tokens: 15,
      },
    },
  },
  { asType: "generation" },
);
generation.end();
```

你也可以通过 `generation.update()` 和 `generation.end()` 摄取 OpenAI 风格的用量。

## 故障排查

generation 头部中的 `usage not submitted` 和 `no cost` 警告会说明用量缺失或没有模型价格匹配的情况。将鼠标悬停或聚焦到警告上，可看到指向模型设置和摄取指南的链接。

如果你的 generation 上看不到成本，请检查以下各项：

- **必须有用量或成本。** Langfuse 只有在摄取了用量时才能推断成本。如果既没有摄取成本也没有摄取用量，就不会计算成本。请确认你的集成捕获了提供商用量，或[手动摄取用量或成本](#手动摄取用量与成本)。
- **模型必须匹配某个定义。** 推断成本要求存在一个模型定义，其 `match_pattern` 与 generation 的 `model` 值匹配。如果没有模型匹配，请添加[自定义模型定义](#添加自定义模型定义)。
- **模型定义的更改只对新 generation 生效。** 如果你更改或添加模型定义，更新后的成本只应用于之后记录的 generation。
- **只有 `generation` 和 `embedding` 观测追踪成本。** 其他观测类型不携带用量或成本。
- **网关：** 如果你使用 [OpenRouter](https://langfuse.com/integrations/gateways/openrouter#cost-tracking)，Langfuse 可以直接捕获 OpenRouter 的成本信息。如果你使用 LiteLLM，Langfuse 会直接捕获每个 LiteLLM 响应中返回的成本信息。

## GitHub 讨论
