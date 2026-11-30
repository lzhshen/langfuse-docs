---
title: 版本控制
seoTitle: "提示词版本控制"
sidebarTitle: 版本控制
description: 使用提示词标签在 SDK 中获取指定的提示词版本。
---

# 提示词版本控制

在 Langfuse 中，提示词的版本控制与部署通过 `versions` 和 `labels` 管理。

## 实现

### 版本与标签

每个提示词版本都会自动获得一个 `version ID`。此外，你可以分配 `labels`，以贴合自己的版本命名方案。

标签可用于把提示词分配到环境（staging、production）、租户（tenant-1、tenant-2）或实验（prod-a、prod-b）。

**Langfuse UI**

在 Langfuse UI 中给提示词分配标签。

_[视频：把提示词版本提升到 production](https://static.langfuse.com/docs-videos/deploy-prompt.mp4)：Prompts > qa-answer-with-context-chat，选中最新版本（#12）。点击 “Add label”，勾选 “Promote to production?” 下的 production，然后点击 “Save and promote to production”；production 标签移到 #12。视频随后选中 #9，并把它重新提升到 production。_

**Python SDK**

使用 Python SDK 在创建新的提示词版本时给提示词分配标签。

```python {5}
langfuse.create_prompt(
    name="movie-critic",
    type="text",
    prompt="As a {{criticlevel}} movie critic, do you like {{movie}}?",
    labels=["production"],  # add the label "production" to the prompt version
)
```

你也可以用 Python SDK 更新已有提示词版本的标签：

```python {5}
langfuse = Langfuse()
langfuse.update_prompt(
    name="movie-critic",
    version=1,
    new_labels=["john", "doe"], # assign these labels to the prompt version
)
```

**JS/TS SDK**

使用 JS/TS SDK 在创建新的提示词版本时给提示词分配标签。

```ts {5}
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

await langfuse.prompt.create({
  name: "movie-critic",
  type: "text",
  prompt: "As a {{criticlevel}} critic, do you like {{movie}}?",
  labels: ["production"], // add the label "production" to the prompt version
});
```

你也可以用 JS/TS SDK 更新已有提示词版本的标签：

```ts {5}
await langfuse.prompt.update({
  name: "movie-critic",
  version: 1,
  newLabels: ["john", "doe"],
});
```

## 按标签或版本获取

在应用中使用提示词时，你可以获取某个特定版本，也可以按标签获取。
下面是通过标签或版本获取提示词的示例。

**要「部署」某个提示词版本**，你必须把 `production` 或你创建的环境标签分配给该提示词版本。

关于获取提示词的几点说明：

- `latest` 标签指向最近创建的版本。
- 使用提示词时不指定标签，Langfuse 会提供带 `production` 标签的版本。
- 如果没有版本带有请求的标签，请求会以 `404 Not Found` 失败。Langfuse 绝不会静默回退到 `production` 或 `latest`；参见[标签解析的工作机制](#标签解析的工作机制)。

**Python SDK**

```python
from langfuse import get_client

# Initialize Langfuse client
langfuse = get_client()

# Get specific version
prompt = langfuse.get_prompt("movie-critic", version=1)

# Get specific label
prompt = langfuse.get_prompt("movie-critic", label="staging")

# Get latest prompt version. The 'latest' label is automatically maintained by Langfuse.
prompt = langfuse.get_prompt("movie-critic", label="latest")
```

**JS/TS SDK**

```ts
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Get specific version of a prompt (here version 1)
const prompt = await langfuse.prompt.get("movie-critic", {
  version: 1,
});

// Get specific label
const prompt = await langfuse.prompt.get("movie-critic", {
  label: "staging",
});

// Get latest prompt version. The 'latest' label is automatically maintained by Langfuse.
const prompt = await langfuse.prompt.get("movie-critic", {
  label: "latest",
});
```

### 标签解析的工作机制

SDK 通过 `GET /api/public/v2/prompts/{name}` 获取提示词，因此无论你直接调用 API 还是使用 `get_prompt` / `prompt.get`，以下规则都适用：

| 你传入                          | Langfuse 返回                                                                                      |
| ------------------------------- | -------------------------------------------------------------------------------------------------- |
| 既没有 `label` 也没有 `version` | 带 `production` 标签的版本。如果没有版本带有该标签，请求以 `404` 失败。                            |
| `label="staging"`               | 当前带 `staging` 的版本。如果没有版本带有该标签，返回 `404`，不会回退到 `production` 或 `latest`。 |
| `version=3`                     | 版本 3，与它的标签无关。                                                                           |
| 同时传入 `label` 和 `version`   | `400` 错误：两者互斥。                                                                             |

由于标签缺失是错误而不是回退，标签名里的拼写错误、或环境标签从未被分配，都会立刻表现为获取失败，而不是返回错误的提示词。如果配置了[回退提示词](https://langfuse.com/docs/prompt-management/features/guaranteed-availability)，SDK 会用它处理这种情况；否则错误会传播到你的代码。

要查看存在哪些标签而不获取特定版本，可以列出提示词：`GET /api/public/v2/prompts` 返回每个提示词及其 `labels` 数组，`GET /api/public/v2/prompts?label=staging` 只返回有版本携带该标签的提示词。标签在 UI 中提示词的版本表格里也可见。

## 运维工作流

### 回滚

当某个提示词带有 `production` 标签时，SDK 默认提供的就是这个版本。在 Langfuse UI 中把 `production` 标签设置到一个更早的版本上，就能快速回滚。

### 提示词差异对比

提示词版本差异视图会展示你随时间对提示词所做的改动。它帮你了解提示词如何演进、做过哪些改动，以便排查问题或理解改动的影响。

_[视频：对比两个提示词版本](https://static.langfuse.com/docs-videos/prompt-changes.mp4)：Prompts > support-reply，选中最新版本（#5）。在版本列表中悬停一个更早的版本，点击它的对比图标；“Changes v2 → v5” 对话框显示内容与配置的差异。然后关闭对话框。_

### 受保护的提示词标签

**这个功能在哪里可用？**

| 方案        | 可用性              |
| ----------- | ------------------- |
| Hobby       | 不可用              |
| Core        | 不可用              |
| Pro         | 需要 Teams 附加组件 |
| Enterprise  | 可用                |
| Self Hosted | Enterprise Edition  |

受保护的提示词标签让项目管理员和所有者（[RBAC 文档](https://langfuse.com/docs/rbac)）可以阻止标签被修改或删除，从而更好地控制提示词部署。

把 `production` 这类标签标记为受保护后：

- `viewer` 和 `member` 角色无法在提示词上修改或删除该标签，从而阻止改动 `production` 提示词版本。这同时也会阻止删除该提示词。
- `admin` 和 `owner` 角色仍可修改或删除该标签，从而实际改变 `production` 提示词版本。

管理员和所有者可以在项目设置中更新标签的保护状态。

_[视频：保护提示词标签](https://static.langfuse.com/docs-videos/250402-protected-prompt-labels.mp4)：Project Settings > “Protected Labels”。在 “Select or enter a label” 中选择 production 并点击 “Add”，然后对 staging 做同样操作。此后只有管理员和所有者能在提示词上设置或移除这些标签。企业版功能。_

## 相关资源

- 提示词归属于项目。如果你为不同环境使用独立项目，参见[如何在项目之间同步提示词](https://langfuse.com/faq/all/managing-different-environments)
- 要在提升标签前在数据集上对比提示词版本，请运行[实验](https://langfuse.com/docs/evaluation/core-concepts#experiments)。
