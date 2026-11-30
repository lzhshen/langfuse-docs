---
title: 数据集
description: 使用 Langfuse 数据集创建结构化实验，用来测试和基准评测 LLM 应用。
sidebarTitle: 数据集
---

# 数据集

数据集是一组输入与预期输出的集合，用来测试你的应用。基于 [UI](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui) 的、基于 [SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) 的，以及基于 [OpenTelemetry](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry) 的实验，都可以使用 Langfuse 数据集。

_Langfuse 数据集视图_

![数据集](https://langfuse.com/images/docs/datasets-overview.png)

## 为什么使用数据集？

- 借助真实的生产追踪，为你的应用创建测试用例
- 与团队协作创建并收集数据集条目
- 为测试数据提供唯一可信来源

关于如何确定数据集范围、挑选贴近真实的输入，以及编写你真正可以据此评估的预期输出，请阅读 [在 Langfuse Academy 中设计数据集](https://langfuse.com/academy/datasets/designing-great-datasets)。

## 快速开始

<Steps>

### 创建数据集

数据集有一个名称，在项目内唯一。

**Python SDK**

```python
langfuse.create_dataset(
    name="<dataset_name>",
    # optional description
    description="My first dataset",
    # optional metadata
    metadata={
        "author": "Alice",
        "date": "2022-01-01",
        "type": "benchmark"
    }
)
```

_初始化 Python 客户端的细节，参见 [Python SDK](https://langfuse.com/docs/observability/sdk/overview) 文档。_

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client"

const langfuse = new LangfuseClient()

await langfuse.api.datasets.create({
  name: "<dataset_name>",
  // optional description
  description: "My first dataset",
  // optional metadata
  metadata: {
    author: "Alice",
    date: "2022-01-01",
    type: "benchmark",
  },
});
```

**Langfuse UI**

1. **导航到** `Your Project` > `Datasets`
2. **点击** `+ New dataset` 创建新的数据集。

![创建数据集](https://langfuse.com/images/docs/create_dataset.png)

### 上传或创建新的数据集条目

为数据集添加条目时，提供输入，并可选地提供预期输出。如果你愿意，也可以通过 Langfuse UI 的 CSV 上传功能导入数据集条目。

**Python SDK**

```python
langfuse.create_dataset_item(
    dataset_name="<dataset_name>",
    # any python object or value, optional
    input={
        "text": "hello world"
    },
    # any python object or value, optional
    expected_output={
        "text": "hello world"
    },
    # metadata, optional
    metadata={
        "model": "llama3",
    }
)
```

你也可以为数据集条目的 `input`、`expected_output` 或 `metadata` 添加媒体：

```python
from langfuse.media import LangfuseMedia

langfuse.create_dataset_item(
    dataset_name="visual-qa",
    input={
        "question": "What is shown in this image?",
        "image": LangfuseMedia(
            file_path="./example.jpg",
            content_type="image/jpeg",
        ),
    },
    expected_output={"label": "invoice"},
)
```

_初始化 Python 客户端的细节，参见 [Python SDK](https://langfuse.com/docs/observability/sdk/overview) 文档。_

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

await langfuse.dataset.createItem({
  datasetName: "<dataset_name>",
  // any JS object or value
  input: {
    text: "hello world",
  },
  // any JS object or value, optional
  expectedOutput: {
    text: "hello world",
  },
  // metadata, optional
  metadata: {
    model: "llama3",
  },
});
```

你也可以为数据集条目的 `input`、`expectedOutput` 或 `metadata` 添加媒体：

```ts
import { LangfuseClient, LangfuseMedia } from "@langfuse/client";
import fs from "node:fs";

const langfuse = new LangfuseClient();

await langfuse.dataset.createItem({
  datasetName: "visual-qa",
  input: {
    question: "What is shown in this image?",
    image: new LangfuseMedia({
      source: "bytes",
      contentBytes: fs.readFileSync("./example.jpg"),
      contentType: "image/jpeg",
    }),
  },
  expectedOutput: { label: "invoice" },
});
```

_初始化 JS/TS 客户端的细节，参见 [JS/TS SDK](https://langfuse.com/docs/observability/sdk/overview) 文档。_

**Langfuse UI**

**Add item**

_[视频：手动添加数据集条目](https://static.langfuse.com/docs-videos/dataset-item-create.mp4)：Datasets > san-francisco-sites。点击“New item”，把问题“Which Art Deco tower stands on Telegraph Hill?”作为 Input 填入，把“Coit Tower”作为 Expected output 填入，然后点击“Add to dataset”。该条目会出现在 Items 表格顶部。_

**Import CSV**

_[视频：从 CSV 导入数据集条目](https://static.langfuse.com/docs-videos/dataset-item-upload.mp4)：空数据集 > “Upload CSV”：选择一个 CSV 文件，然后把 CSV 的 input、expected_output 和 metadata 列分别拖到“Map to Dataset Items”下的 Input、Expected Output 和 Metadata 字段，再点击“Import”。这些行会作为数据集条目出现。_

_数据集上传用于上传输入与预期输出。如果你已经有生成的输出，请使用 [Experiments SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。_

**Add from trace**

_[视频：把一次 generation 添加到数据集](https://static.langfuse.com/docs-videos/datasets-add-from-trace.mp4)：追踪详情中选中了 generate-reply 这个 generation。点击观测标题栏里的“Add to” > “Dataset” > support-replies。“Add item to datasets”对话框会打开，并预填该 generation 的输入，以及作为预期输出的输出；点击“Add to dataset”。_

**Add batch from observations table**

在 **Observations** 表格中选中多条观测，然后点击 **Actions** → **Add to dataset**。你可以新建数据集，也可以添加到已有数据集，并通过灵活的字段映射选项控制观测数据如何映射到数据集条目。详见[批量把观测添加到数据集](https://langfuse.com/docs/evaluation/experiments/datasets#batch-add-observations-to-datasets)。

</Steps>

## 多模态数据集条目

数据集条目的 `input`、`expectedOutput` 和 `metadata` 字段可以包含媒体附件，例如图片、音频、视频、文档和其他文件。你可以在创建或编辑条目时通过 Langfuse UI 添加媒体，也可以通过 Python 和 JS/TS SDK 用 `LangfuseMedia` 上传媒体。

多模态数据集只在基于 SDK 的实验中得到支持，要求 Python SDK
`>= 4.10.0`，JS/TS SDK `@langfuse/client >= 5.6.0`。基于 UI 的
实验暂不支持带媒体附件的数据集条目。

在 UI 中打开数据集条目，使用附件按钮、拖放，或把文件粘贴到 `input`、`expectedOutput` 或 `metadata` 编辑器中。

_[视频：为数据集条目添加图片](https://static.langfuse.com/docs-videos/2026-06-17-create-multimodal-dataset-item.mp4)：Datasets > support-screenshots。点击“New item”，输入 JSON，然后用 Input 编辑器的附件（回形针）按钮上传一张结账页面截图；编辑器会插入一条带图片预览的媒体引用。点击“Add to dataset”，该条目就会出现在列表中。_

在 SDK 中，创建数据集条目之前先把媒体包进 `LangfuseMedia`。SDK 会上传媒体，在数据集条目中保存引用，Langfuse UI 会渲染附件预览。

**Python SDK**

```python
from langfuse import get_client
from langfuse.media import LangfuseMedia

langfuse = get_client()

langfuse.create_dataset_item(
    dataset_name="visual-qa",
    input={
        "question": "What is shown in this image?",
        "image": LangfuseMedia(
            file_path="./example.jpg",
            content_type="image/jpeg",
        ),
    },
    expected_output={"label": "invoice"},
)

dataset = langfuse.get_dataset("visual-qa")
```

**JS/TS SDK**

```ts
import { LangfuseClient, LangfuseMedia } from "@langfuse/client";
import fs from "node:fs";

const langfuse = new LangfuseClient();

await langfuse.dataset.createItem({
  datasetName: "visual-qa",
  input: {
    question: "What is shown in this image?",
    image: new LangfuseMedia({
      source: "bytes",
      contentBytes: fs.readFileSync("./example.jpg"),
      contentType: "image/jpeg",
    }),
  },
  expectedOutput: { label: "invoice" },
});

const dataset = await langfuse.dataset.get("visual-qa");
```

在实验中使用多模态条目，参见[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk#multimodal-experiments)。

CSV 导入面向文本和结构化 JSON 的数据集条目。多模态数据集条目请使用
UI 条目编辑器或 SDK。

## 数据集文件夹

可以把数据集组织到虚拟文件夹中，把用途相似的数据集归为一组。
要创建文件夹，在数据集名称中加入斜杠（`/`）。UI 会自动把每个以 `/` 结尾的片段显示为文件夹。

### 在文件夹中创建并获取数据集

在数据集名称中加入斜杠（`/`），用 Langfuse UI 或 SDK 在文件夹中创建并获取数据集。

**Python SDK**

```python
dataset_name = "evaluation/qa-dataset"

# When creating a dataset, use the full dataset name
langfuse.create_dataset(
    name=dataset_name,
)

# When fetching a dataset in a folder, use the full dataset name
langfuse.get_dataset(
    name=dataset_name
)

```

这会创建并获取一个名称为 `qa-dataset` 的数据集，它位于名为 `evaluation` 的文件夹中。完整的数据集名称仍然是 `evaluation/qa-dataset`。

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

const datasetName = "evaluation/qa-dataset";
const encodedName = encodeURIComponent(datasetName); // "evaluation%2Fqa-dataset"

// When creating a dataset, use the full dataset name
await langfuse.dataset.create(datasetName);

// When fetching a dataset in a folder, use the encoded name
await langfuse.dataset.get(encodedName);
```

这会创建并获取一个名称为 `qa-dataset` 的数据集，它位于名为 `evaluation` 的文件夹中。完整的数据集名称仍然是 `evaluation/qa-dataset`。

**Langfuse UI**

在 UI 中创建数据集，并在名称字段里使用斜杠（`/`）把它组织到文件夹中。要获取它，导航到该文件夹，点击文件夹名称，再点击列表中的数据集名称。

**URL 编码**：在 API 或 JS/TS SDK 中把带斜杠的数据集名称用作路径参数时，使用 URL 编码。例如在 TypeScript 中：`encodeURIComponent(name)`。

## 版本管理

要通过 Langfuse UI 访问数据集版本，导航到：**Datasets** > **导航到指定数据集** > **选择 Items 标签页**。在这个页面上可以切换版本视图。

对数据集条目的每次 `add`、`update`、`delete` 或 `archive` 都会产生新的数据集版本。版本用时间戳记录随时间的变更。

`GET` API 默认返回查询时刻的最新版本。你可以用 `version` 参数获取特定版本时间戳的数据集。

版本管理只适用于数据集条目，不适用于数据集 schema。数据集 schema 的变更不会创建新版本。

### 获取指定版本的数据集

提供版本时间戳，就能取回数据集在某个时间点的状态。这样只会返回该时间戳下已存在的条目。

**Python SDK**

```python
from langfuse import get_client
from datetime import datetime, timezone

langfuse = get_client()

# Capture dataset state as of 2025-12-15 at 06:30:00 UTC
version_timestamp = datetime(2025, 12, 15, 6, 30, 0, tzinfo=timezone.utc)

# Fetch dataset at version timestamp
dataset_at_version = langfuse.get_dataset(
    name="my-dataset",
    version=version_timestamp
)

# Fetch latest version
dataset_latest = langfuse.get_dataset(name="my-dataset")
```

**JS/TS SDK**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Capture the timestamp (use item's createdAt)
const versionTimestamp = new Date("2025-12-15T06:30:00Z").toISOString();

// Fetch dataset at version timestamp
const datasetAtVersion = await langfuse.dataset.get("my-dataset", {
  version: versionTimestamp
});

// Fetch latest version
const datasetLatest = await langfuse.dataset.get("my-dataset");
```

**Langfuse UI**

导航到 **Datasets** → **选择一个数据集** → **Items 标签页** → 切换 **Version view**，即可查看所有数据集版本。

![数据集版本视图](https://langfuse.com/images/docs/dataset-versioned-items.png)

### 在带版本的数据集上运行实验

你可以直接在带版本的数据集上运行实验。这适合比较模型在不同数据集版本上的表现，或用某个时间点的精确数据集状态复现实验结果。

**Python SDK**

```python
from datetime import datetime, timezone
from langfuse import Langfuse

langfuse = Langfuse()

version_timestamp = datetime(2025, 12, 15, 6, 30, 0, tzinfo=timezone.utc)

# Fetch versioned dataset
versioned_dataset = langfuse.get_dataset("qa-dataset", version=version_timestamp)

# Run experiment on the versioned dataset
def my_llm_application(*, item, **kwargs):
    # Your LLM application logic here
    # For this example, we'll just return the expected output
    return item.expected_output

result = versioned_dataset.run_experiment(
    name="Baseline Experiment v1",
    description="Running on dataset v1",
    task=my_llm_application
)
```

**JS/TS SDK**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Capture the version timestamp
const versionTimestamp = new Date("2025-12-15T06:30:00Z").toISOString();

// Fetch versioned dataset
const versionedDataset = await langfuse.dataset.get("qa-dataset", {
  version: versionTimestamp
});
// Run experiment on the versioned dataset
const result = await versionedDataset.runExperiment({
  name: "Baseline Experiment v1",
  description: "Running on dataset v1",
  task: async (item) => {
    // Your LLM application logic here
    // For this example, we'll just return the expected output
    return item.expectedOutput;
  }
});
```

**Langfuse UI**

在 UI 中运行实验时，你可以选择特定的数据集版本：

1. 导航到 **Experiments** → **Run Experiment**
2. 在 **Dataset Selection** 步骤选择你的数据集
3. 从 **Dataset Version** 下拉框选择一个版本
4. 下拉框会显示可用的版本时间戳
5. 实验将针对数据集在该特定时间点的状态运行
6. 如果未选择版本，实验将针对最新版本运行

![数据集版本选择](https://langfuse.com/images/docs/dataset-versioned-items.png)

这种方式通过以下能力确保可复现性：

- 即使条目已被更新或删除，也能在历史数据集版本上重跑实验
- 比较数据集变更前后的模型表现
- 保持实验一致性，并复现之前运行的精确结果
- 在同一基线数据集版本上测试改进

## Schema 校验

你可以选择为数据集添加 JSON Schema 校验，确保所有数据集条目都符合已定义的结构。这有助于维护数据质量、尽早发现错误，并保证团队内的数据一致。

创建或更新数据集时，你可以为 `input` 和/或 `expectedOutput` 字段定义 JSON schema。设置之后，所有数据集条目都会自动按这些 schema 校验。合法条目被接受，非法条目被拒绝，并给出详细错误信息说明校验问题。

**Python SDK**

```python
langfuse.create_dataset(
    name="qa-conversations",
    input_schema={
        "type": "object",
        "properties": {
            "messages": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "role": {"type": "string", "enum": ["user", "assistant", "system"]},
                        "content": {"type": "string"}
                    },
                    "required": ["role", "content"]
                }
            }
        },
        "required": ["messages"]
    },
    expected_output_schema={
        "type": "object",
        "properties": {"response": {"type": "string"}},
        "required": ["response"]
    }
)
```

**JS/TS SDK**

```typescript
await langfuse.api.datasets.create({
  name: "qa-conversations",
  inputSchema: {
    type: "object",
    properties: {
      messages: {
        type: "array",
        items: {
          type: "object",
          properties: {
            role: { type: "string", enum: ["user", "assistant", "system"] },
            content: { type: "string" }
          },
          required: ["role", "content"]
        }
      }
    },
    required: ["messages"]
  },
  expectedOutputSchema: {
    type: "object",
    properties: { response: { type: "string" } },
    required: ["response"]
  }
});
```

**Langfuse UI**

导航到 **Datasets** → **New Dataset**，或编辑已有数据集 → 展开 **Schema Validation** 分区 → 添加你的 JSON schema → 点击 **Save**。

## 创建合成数据集

你经常需要创建合成样本，以便启动数据集来测试你的应用。LLM 很擅长通过提示生成常见问题或任务。

要开始，请查看这个 cookbook 中生成合成数据集的示例：

- [Notebook：合成数据集](https://langfuse.com/docs/evaluation/features/synthetic-datasets)

## 从生产数据创建条目

一个常见工作流是：挑出应用表现不如预期的生产追踪。然后让专家补上预期输出，以便在同一批数据上测试应用的新版本。

**Python SDK**

```python
langfuse.create_dataset_item(
    dataset_name="<dataset_name>",
    input={ "text": "hello world" },
    expected_output={ "text": "hello world" },
    # link to a trace
    source_trace_id="<trace_id>",
    # optional: link to a specific observation
    source_observation_id="<observation_id>"
)
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

await langfuse.dataset.createItem({
  datasetName: "<dataset_name>",
  input: { text: "hello world" },
  expectedOutput: { text: "hello world" },
  // link to a trace
  sourceTraceId: "<trace_id>",
  // optional: link to a specific observation
  sourceObservationId: "<observation_id>",
});
```

**Langfuse UI**

在 UI 中，对生产追踪的任意[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)使用 `+ Add to dataset`。

_[视频：把一次 generation 添加到数据集](https://static.langfuse.com/docs-videos/datasets-add-from-trace.mp4)：追踪详情中选中了 generate-reply 这个 generation。点击观测标题栏里的“Add to” > “Dataset” > support-replies。“Add item to datasets”对话框会打开，并预填该 generation 的输入，以及作为预期输出的输出；点击“Add to dataset”。_

## 批量把观测添加到数据集

你可以直接从观测表格把多条观测批量添加到数据集。这适合快速用生产数据搭建测试数据集。

字段映射系统让你控制观测数据如何转换成数据集条目。你可以按原样使用整个字段（例如把完整的观测输入映射到数据集条目输入），用 JSON path 表达式提取特定值，或者从多个字段构建自定义对象。

1. 导航到 **Observations** 表格
2. 用筛选器找到相关观测
3. 用复选框选中观测
4. 点击 **Actions** → **Add to dataset**
5. 选择新建数据集或选择已有数据集
6. 配置字段映射，控制观测数据如何映射到数据集条目字段
7. 预览映射并确认

批量操作在后台运行，支持部分成功。如果某些观测未通过数据集 schema 校验，合法条目仍会被添加，错误会被记录以便复查。你可以在 **Settings** → **Batch Actions** 中查看进度。

## 编辑或归档数据集条目

你可以编辑或归档数据集条目。归档条目会让它们不再参与后续的实验运行。

**Python SDK**

提供要更新条目的 `id`，即可 upsert 条目。

```python
langfuse.create_dataset_item(
    dataset_name="<dataset_name>",
    id="<item_id>",
    # example: update status to "ARCHIVED"
    status="ARCHIVED"
)
```

**JS/TS SDK**

提供要更新条目的 `id`，即可 upsert 条目。

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

await langfuse.dataset.createItem({
  datasetName: "<dataset_name>",
  id: "<item_id>",
  // example: update status to "ARCHIVED"
  status: "ARCHIVED",
});
```

**Langfuse UI**

在 UI 中，点击条目 id 即可编辑条目。要归档或删除条目，点击条目旁的三个点，选择 `Archive` 或 `Delete`。

![删除条目](https://langfuse.com/images/docs/dataset-delete-items.png)

## 数据集实验

创建数据集之后，你就可以基于它测试和评估你的应用。

- [通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)
- [通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)
- [通过 OpenTelemetry 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-opentelemetry)

进一步了解[实验数据模型](https://langfuse.com/docs/evaluation/experiments/data-model)。
