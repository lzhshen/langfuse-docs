---
title: "05 构建评估数据集"
description: "数据集是你对系统在生产环境中将面对什么的一种表示：你预期的输入，以及针对每个输入，什么样的回答才算好。把一套清晰的预期写下来，你就能在每次改动后让 agent 对它们重跑一遍，知道自己是帮上了忙还是搞坏了。好的数据集是自信发布、持续迭代而不出现回退的基础..."
---

# 05 构建评估数据集

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境搭建请使用该仓库。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/05-dataset.md)

## 为什么要构建数据集

数据集是你对系统在生产环境中将面对什么的一种表示：你预期的输入，以及针对每个输入，什么样的回答才算好。把一套清晰的预期写下来，你就能在每次改动后让 agent 对它们重跑一遍，知道自己是帮上了忙还是搞坏了。好的数据集是自信发布、迭代而不出现回退的基础。

补充材料：

- 文档：[Datasets](../../docs/evaluation/experiments/datasets.md)
- Academy：[Datasets](https://langfuse.com/academy/datasets)

## 目标

创建第一个评估数据集，覆盖 Specs 需要处理的那几类请求。

1. **确定目标**：为你的评估数据集定下目标。
2. **设计条目结构**：每个数据集条目都有相同的三个字段，我们希望自己的条目能对应 agent 的真实输入。
3. **写入托管数据集**：让它存在于 Langfuse 中，为下一步的实验做好准备。

## 起点

```bash
git checkout checkpoint/05-dataset
```

此时你有一个完成了追踪、归因和监控的应用。在这个检查点上，仓库里已经有 `data/seed-dataset.json` 和 `scripts/seed-dataset.ts`。

确认 `.env` 中有：

```bash
DATASET_NAME=dad-it-support-workshop
```

## 步骤 1：确定评估数据集的目标

从你预期系统在生产环境中会遇到的情况出发，也从对你重要的事情出发来构建评估数据集，也就是你想通过评估来确认系统运行正常的那些点。之前的错误分析是很好的起点。

对 Specs 来说，最重要的有两件事：

- **回答是正确。**
- **agent 的行为是恰当的**：它知道什么时候该回答、什么时候该把问题转出去、什么时候要先追问一句。错误分析显示，超出范围的问题经常照样被回答了。

除此之外，数据集还应覆盖我们预期 Specs 在生产中要处理的各种输入形态，至少是目前已经见到的那些。它混合了已经表现良好的场景，例如通过了错误分析的追踪，也混合了过去出过问题的场景，以及必须被正确处理的场景。

起始数据集有 25 个条目。其中 9 个来自你在 [4.1 错误分析](04-monitoring/error-analysis.md) 中查看过的追踪（`"source": "error-analysis"`）；另外 16 个覆盖它没有包含的场景（`"source": "starter"`），因此第 07 步的提示词也会在它并非据此撰写的场景上受到衡量。它们一起覆盖：

- iPhone 使用问题，从蓝牙、Wi-Fi 到 WhatsApp、地图和照片
- 超出范围的请求，例如要一份蛋糕食谱或报税
- 多轮对话，例如追问（「月亮图标在哪里？」）或修好之后再问一个跑题的问题
- agent 必须说明的限制，例如密码或实时位置
- 需要先追问澄清的模糊请求（「我的手机用不了。」）

如果之后添加条目，优先选择与你在监控中看到的真实信号相符的条目，而不是凭空编造的条目。关于如何挑选数据集内容，详见 Academy 的 [building datasets](https://langfuse.com/academy/datasets) 页面。

## 步骤 2：设计条目结构

Langfuse 中的数据集条目遵循统一的结构：三个字段，一个必填，两个可选：

| 字段             | 必填 | 用途                                                                                        |
| ---------------- | ---- | ------------------------------------------------------------------------------------------- |
| `input`          | 是   | 你喂给 agent 的内容。对我们来说，就是 `/api/chat` 接受的同一种 `{ messages: [...] }` 结构。 |
| `expectedOutput` | 可选 | 好的回答应该长什么样。自由格式：供评估器比较实际输出与预期输出。                            |
| `metadata`       | 可选 | 用于筛选和分组的标签或其他字段（`category`、`difficulty` 等）。                             |

在我们的场景里，一个条目在概念上的结构是：

```json
{
  "input": "How do I turn Bluetooth on on my iPhone?",
  "expectedOutput": {
    "idealAnswer": "1. Open the Settings app.\n2. Tap Bluetooth.\n3. Turn the Bluetooth switch on. It turns green when Bluetooth is on.",
    "expectedBehavior": "reply"
  },
  "metadata": { "category": "iphone-bluetooth", "difficulty": "easy", "source": "starter" }
}
```

`expectedOutput` 里的两个字段对应第 1 步中的两个评估问题：

- **`idealAnswer`**：回答是否正确？这是我们想要的回复，按提示词要求的方式写，只包含真正重要的步骤。
- **`expectedBehavior`**：Specs 的行为是否恰当？取值为 `reply`、`defer_question` 或 `ask_follow_up` 之一。

在第 06 章你会看到这两者各自如何被评估。

之后并排比较实验运行时，`metadata` 让我们可以按类别、难度或来源切分运行结果。

如果你去看 `data/seed-dataset.json` 里的实际 JSON，`input` 是 `/api/chat` 接受的完整 `{ messages: [...] }` 结构，另外还有一个用于数据集行的 `id` 字段。多轮条目会在该数组里带上之前的用户和助手轮次，而预期针对的是最后一条回复。上面的示例我们做了简化，用来展示 _一个条目是什么_；磁盘上的格式则是实验脚本（第 06 步）可以直接喂给 `runSupportConversation(...)` 而无需重写输入的形式。

## 步骤 3：写入数据集

把条目放进 Langfuse 数据集有几种方式：

- 在界面中**手动添加条目**（Datasets → New item）。
- 通过界面**上传 CSV / JSON** 文件。
- 直接从 Trace 视图把**线上生产追踪**转成数据集条目：一旦监控能捕获到有意思的追踪，这是最强大的路径。
- 通过 SDK / CLI **以编程方式写入**：最适合像我们这样的一次性批量导入。

本工作坊采用编程方式，因为我们已经有一份整理好的 JSON 文件：

```bash
npm run dataset:seed
```

打开 Langfuse 的 **Datasets**。列表视图应显示新建的 `dad-it-support-workshop` 数据集，包含 25 个条目和 0 次实验运行（到目前为止）。

点进该数据集并切换到 **Items** 标签页。你应该能看到每个已写入的条目，带有 input、expected output 和 metadata 列：

![已写入数据集的条目视图：每一行都有 messages 输入、理想答案与预期行为，以及来源、类别和难度这些 metadata。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/datasets/05-dataset-items.png)

## 如何确认完成

- 数据集出现在 Langfuse 中，且包含所有条目。
- 条目输入看起来像真实对话轮次会有的 `messages` 数组。
- 你能说清数据集覆盖了哪些失败模式。

## 总结

数据集是你写下系统该处理什么的方式。一个好的数据集能给你信心去发布，并在迭代时不出现回退。你可以通过 [Langfuse CLI](../../docs/api-and-data-platform/features/cli.md) 或 skill 写入数据集，在界面中从生产追踪构建，或者像我们这样在代码里维护：合适的方式取决于你最好的样例来自哪里。

接下来我们用这份数据集对 agent 运行实验。

## 结束状态

这是 `06-experiments` 的起点。
