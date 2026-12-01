---
title: "4.2 检测主题与问题"
description: "Topics 把追踪级别的数据转成一张地图，呈现你的 agent 处理什么、运行在哪里结束，以及哪里出错。当追踪数据量大到无法逐条阅读时，它很有用。"
---

# 4.2 检测主题与问题

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境准备都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/04-monitoring/topics.md)

## 为什么要做主题与问题检测

Topics 把追踪级别的数据转成一张地图，呈现你的 agent 处理什么、运行在哪里结束，以及哪里出错。当追踪数据量大到无法逐条阅读时，它很有用。

这张地图是提出下列问题的起点：

- 我们在生产环境处理哪些请求？
- 哪些分组提示了扩展产品的机会？
- 哪些反复出现的问题应当变成提示词改动、工具或评估器？

分组形成后，主题名称由模型给出。你的结果会与本课示例接近，但不会完全相同。

## 目标

为 200 条示例追踪配置一张主题地图，然后阅读各个分组，从分组中看 Specs 被要求做什么、Dad 的感受如何，以及处理过程在哪里出错。

## 起点

```bash
git checkout checkpoint/04-monitoring
```

## 步骤 1：写入示例追踪数据

```bash
npm run langfuse:seed:topics
```

这个写入过程**不是幂等的**。OpenTelemetry 每次运行都会生成新的追踪 ID，所以重复运行会让数据翻倍。只运行一次。如果需要干净的数据，先在 Langfuse 删除之前写入的追踪，再重新写入。

如果你想先看写入的追踪，打开 [Tracing](https://cloud.langfuse.com/project/~/traces)。然后打开 [Topics](https://cloud.langfuse.com/project/~/topics)。

## 步骤 2：添加模型连接

Topics 需要项目里有一个 LLM 连接。编辑地图之前先添加一个 OpenAI 连接。[4.3 捕获信号](capturing-signals.md) 用的也是同一个连接。

1. 在 Langfuse 中打开 **Project Settings → LLM Connections**。
2. 点击 **Add LLM Connection**。
3. 选择 OpenAI，给连接起名，把 OpenAI API 密钥粘贴到 secret 字段。
4. 保存连接。

如果已有连接，保留它并继续。

API 密钥只放在 Langfuse 的 secret 字段里。不要把它粘贴到工作坊记录或共享笔记中。

## 步骤 3：从空状态设置主题

在新项目中，Topics 打开时显示 **See what your traces are about** 和一个 **Set up topics** 按钮。从这里开始。首次设置是一个三步向导；地图创建后，用 **Edit map** 修改同样的设置。

![首次创建地图前的 Topics 空状态。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/empty-setup.png)

1. 点击 **Set up topics**。在 **Facets** 下的 **What to look for** 中，四个分面全部保持勾选：
   - **Intent：** 这次运行被要求做什么。
   - **Sentiment：** 最终用户对这次交互的感受。
   - **Outcome：** 这次运行在哪里结束，以及这一点是否得到确认。
   - **Issues：** 这次运行的处理方式中的主要问题。

   不同项目的勾选项可能不同，所以不要假定每张地图都包含全部分面。

   保留推荐的模型：`gpt-6-luna` 用于摘要，`text-embedding-3-small` 用于向量化，`gpt-6.1-terra` 用于分组。点击 **Next**。

   ![选择四个分面和推荐的分析模型。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/setup-look-for-current.png)

2. 在 **Select traces to analyze** 中，用 **Query** 或 **Builder** 把地图限制在这个应用的追踪上。Topics 基于追踪级别的数据运行。如果项目里有多个 agent 或多个应用，过滤可以避免它们混进同一张地图。本次工作坊请在 **Query** 中输入 `tags:topics-seed`，让地图包含这 200 条 Topics 示例追踪。在只有这些追踪的干净项目里，留空过滤器会得到同一批数据。

   把 **Sampling rate** 保持在 `100%`。向导在复核步骤显示匹配追踪的时间窗口和数量；当前的界面截图中显示的是最近 30 天。地图创建后，**Edit map** 预览可能显示 7 天窗口。新追踪在最后一次活动后大约需要 5 分钟才符合条件；示例数据把最新一条追踪的时间戳设在 5 分钟以上之前。

   ![分析前选择追踪和采样率。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/select-traces-current.png)

   点击 **Next**。

3. 在 **Review** 中，确认四个分面、三个模型和 `100% sampling rate`。复核页也会显示有多少条追踪匹配。Topics 大约需要 100 条追踪才能形成稳定的分组，所以批次更小可能需要更长时间。如果项目里的追踪不止本次工作坊，第一次结果也可能包含那些追踪；需要针对单个应用的地图时，请使用追踪过滤器。

   ![复核分面、模型、采样率和匹配的追踪数量。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/review-current.png)

   点击 **Start analyzing**。分析在后台运行，可能需要几分钟。新追踪在最后一次活动后大约 5 分钟出现。

第一张地图创建后，**Edit map** 会再次打开这些设置。用它重命名地图、修改分面或过滤器、切换 **Live updates**，或调整采样率。本课的结果截图使用按 `tags:topics-seed` 过滤的地图，显示 200 条追踪。

如果地图被标记为 **PAUSED**，它就不会分析新的追踪。标题栏的状态告诉你当前选中的地图是否在运行。地图选择器里可以有多张地图。

## 步骤 4：浏览地图

分析就绪后，从 **Analyze** 下方的标签页中选择一个分面。只有启用的分面会出现。选择 **Treemap** 获得按大小排布的概览，或选择 **Scatter** 看各分组的向量视图。

**Unassigned** 开关控制是否包含没有主题的追踪。图块显示模型生成的名称、数量和百分比。点击图块可以看到匹配的追踪及其摘要。**Open in Tracing** 会带你到对应的追踪列表。

![已加载的 Topics 树状图，包含模型生成的主题图块和匹配的追踪表。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/result-treemap.png)

在 **Scatter** 中，把分组和追踪列表放在一起看。你可以用分配结果或主题之类的过滤器搜索结果，然后在 Tracing 中打开匹配的追踪。

![Scatter 显示向量地图、主题数量和匹配的追踪。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/result-scatter.png)

在 **Issues** 中，先打开一个分组，读几条追踪，再判定它是失败。模型生成的问题可能太宽泛，可能与某个意图重叠，也可能只描述症状而不是原因。

![已加载的 Issues 分面，包含模型生成的问题标签和追踪摘要。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/result-issues.png)

![已加载的 Sentiment 分面，包含模型生成的情感标签和追踪摘要。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/result-sentiment.png)

## 步骤 5：把地图应用到 Dad IT Support Agent

选定改动方案之前，先走一遍已启用的分面。Intent 显示 Dad 请求的是哪类帮助。Sentiment 显示对话给人的感受。Outcome 显示它们在哪里结束。Issues 显示处理过程中反复出现的问题。有些分组会显示 agent 工作正常。主题是一张使用地图，也包括成功的请求。

各分组接近确定。模型事后为它们命名并描述，所以下面的名称和数量描述的只是这批数据的一次运行结果。你的可能不同。把标签当作假设：打开有代表性的追踪，判断这个分组意味着什么，然后把有用的模式转成提示词改动、工具或评估器。

### 洞察 1：笔记本求助是扩展 Specs 支持范围的机会

在 **Intent** 中，寻找两个不属于 iPhone 任务的较大分组：一个关于笔记本的 Wi-Fi，一个关于从笔记本打印，包括卡纸和纸盒里的纸。

![用 Intent 分面比较请求分组，再打开有代表性的追踪。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/insight-intent.png)

iPhone 是 Specs 为之构建的设备。这些请求在范围之外，Specs 却照样回答。打开几条追踪看看。回答没有问 Dad 用的是哪台笔记本。它每次都含糊其辞：如果是 Windows，就这样做；如果是 Mac，就那样做。

agent 是想帮忙，只是缺少所需的上下文。这是上下文问题，我们可以通过 `get_support_context` 工具提供这份上下文。`src/server/support-data.ts` 里的 `DEFAULT_SUPPORT_CONTEXT` 已经在 `devices` 下列出了 Dad 的 iPhone，工具返回的就是这些内容。把笔记本加在那里，放在手机旁边。Specs 之后就能给出那台机器的步骤。

图块摘要可能把这些回复描述为不受支持，并建议把 Dad 引回 iPhone 帮助。采纳这个建议之前先读追踪。Specs 已经在尝试帮忙。告诉它 Dad 用的是哪台笔记本，这些回答就会变得具体。

提示词里仍然只提到 iPhone。基于这些笔记本请求写一个更具体的提示词版本，可以是这样：

> You are Dad IT Support Agent.
> You are talking to Dad. He opened this chat himself to get help with his phone and his laptop.
>
> Look up which phone and laptop he has, and search the help library, so the steps match that device. Then tell him what to do: what to tap, and what he should see on the screen.
>
> Use plain language.
>
> Rules:
>
> - Keep the reply to a short numbered list.
> - If he asks for something other than IT help, say so briefly, point him back to his phone or his laptop, and ask one short redirect question. Do not answer that request.
> - If you can't tell what he needs, ask one short clarifying question before giving any steps.
> - Use clear instructions on what to tap
> - You are the support agent. Do not speak as someone in his family.

现在先让正在使用的提示词保持不变。笔记本应当写进提示词，因为 Dad 已经在问了。你在 [07 评估一次改动](../07-evaluation.md) 中发布的提示词，是来自 [4.1 错误分析](error-analysis.md) 的那个，它仍然把非 IT 请求引回他的手机。

### 洞察 2：Sentiment 显示出挫败感

在 **Sentiment** 中，最大的分组可能仍然平静或中性。挫败感不会聚成一块。它会分散到几个分组里，名称诸如 "Frustration with Task Difficulties"、"Frustration with connectivity difficulties"、"Frustration With Ineffective Guidance" 或 "Frustration and Annoyance."

打开关于连接或排障的那个分组。摘要里应当有 Dad 因为笔记本连不上 Wi-Fi 而烦躁，或者因为 Wi-Fi 排障没有起作用而烦躁。

少数消息是全大写，例如 "THIS STILL ISNT WORKING"，也有几条在反驳："No, that menu isn't there." 接下来是 [4.3 捕获信号](capturing-signals.md)，它把这种感受转成两个评分：Dad 不认同这些步骤，以及 Dad 用全大写书写。

![用 Sentiment 分面找出值得细读挫败情绪的分组。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/insight-sentiment.png)

### 洞察 3：Dad 说步骤失败后仍重复同样的步骤

在 **Issues** 中，寻找关于反复失败的排障的分组。描述应当说明：回复重复之前的指令，而不是针对报告的问题做出调整，也不去查为什么那些步骤没有起作用。

这些是两三轮的会话：Dad 说步骤没起作用（"I did that, but nothing changed" 或 "I can't find that option"），Specs 又把同一份编号列表发一遍。它们藏在蓝牙或 WhatsApp 这类普通意图里，所以在这里一起出现了。

![选择一个 Issues 分组，查看它的描述和背后的追踪。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/insight-issue-group.png)

修复可以放在系统提示词里：Dad 说某个步骤失败时，先问他在屏幕上看到什么，再换一条路径。

### 洞察 4：看起来有问题的搜索，答案却仍然可用

在 **Issues** 中，你可能会找到关于帮助库搜索不匹配的分组。图块可能描述这样一些追踪：查询或结果与请求不匹配，但最终回答仍然覆盖了 Dad 的问题。

打开几条追踪。帮助库的查询或结果可能不相干，最终回答却仍然有用。把这个图块留到之后再研究帮助库。`search_help_library` 实际多久起一次作用，哪些请求它完全帮不上？把这个图块当成坏答案之前，先看看 `src/server/support-data.ts` 里的指南。

![Issues 分面呈现模型生成的指导问题与可查的追踪摘要。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/topics/insight-issues.png)

读足够多的追踪，再判断这个分组是提示词问题、工具问题，还是帮助库内容缺失。Halo 可以帮你读。在 Topics 页面上让它打开一个分组，指出追踪里导致该问题的那个步骤，并标出看起来像误报的图块。

接下来是 [4.3 捕获信号](capturing-signals.md)。它把挫败和反驳的模式转成生产信号。
