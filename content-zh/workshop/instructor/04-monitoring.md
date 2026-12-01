---
title: "04 监控"
description: "学员指南：04 监控"
---

# 04 监控

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。运行应用、检查点分支和本地环境准备都在该仓库里。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/instructor/04-monitoring.md)

学员指南：[04 监控](../learner/04-monitoring/index.md)

- [4.1 错误分析](../learner/04-monitoring/error-analysis.md)
- [4.2 检测主题与问题](../learner/04-monitoring/topics.md)
- [4.3 捕获信号](../learner/04-monitoring/capturing-signals.md)

## 讲师备注

本章从概览页开始，直接进入使用生产追踪的四种方式。那个页面没有 checkout 代码块。仪表盘只是外链，不是动手练习。4.1 错误分析、4.2 检测主题与问题、4.3 捕获信号各有自己的页面。

每个小节预置自己的追踪。不要在概览页预置。

演示顺序：

1. 错误分析，用它自己的 20 条追踪，趁全场还得自己读它们的时候讲。
2. Topics，用该小节预置的 200 条追踪。学员添加 OpenAI 连接，打开空的 Topics 页面，点击 **Set up topics**，保留 Intent、Sentiment、Outcome 和 Issues 及推荐模型，把单 agent 的项目过滤器留空，采样保持 100%，查看匹配追踪数，点击 **Start analyzing**。第一张地图生成后，后续修改走 **Edit map**。
3. 捕获信号，让两个评估器成为他们最后启用的东西。他们复用 Topics 里的连接。

### 4.1 错误分析

- 4.1 小节用 `npm run langfuse:seed:error-analysis` 预置自己的 20 条追踪。其中 7 条是普通的一轮回答。另外 13 条各自恰好有一个失败：5 条超出范围的回答（食谱、投资建议或笔记本支持），2 条用家人语气回答，2 条是 Dad 问这是谁、而 agent 说 "I'm your kid."，还有 4 条冗长且无结构的回答。家人语气那条仍然给出了正确步骤，它从不说 "I am your kid."。识别特征是私人知识，比如以前用过这部手机。那两条身份回答是同一失败模式的明显版本。较长的会话有两到三轮，失败只出现在最新那条回答上。
- 队列名为 `error analysis`，创建时带 `open coding`（Text）和 `pass or fail`（Categorical：pass 和 fail）。标注预置脚本只会找到名称完全一致的队列和配置。选中最后 20 条打了 `error-analysis-seed` 标签的追踪。队列不会纳入之后添加的评分配置。
- `npm run langfuse:seed:error-analysis:annotations` 会为演示填充那个队列。它添加带标签的根观测，为每条写一条 open coding 备注和一个 pass 或 fail 标记，并把这些条目标记为已完成。备注描述回答内容，不点名聚类。学员在实验里仍然要写自己的备注。再次运行会更新同一批评分。
- 在学员写完 open coding 备注之前，不要先把聚类名称给他们。写完一轮之后，他们让 Halo 找聚类。预期名称（out of scope、impersonation 和 lengthy responses）在页面上的折叠块里。那份列表是核对用的，不是给 Halo 的提示词。他们用三个预期来评判每条追踪：结构清晰、易于跟随；只做手机 IT 支持；agent 以 AI agent 的身份谈论自己。
- 让 Halo 为它找到的聚类创建分类评分。如果 Halo 用了不同措辞，在第二轮之前把这些名称映射到那三个决策上。然后他们给每条失败追踪赋值。
- Halo 构建频率仪表盘。页面展示的是图形形态：每个失败类别一根柱子，最长的柱子是出现最频繁的失败。图讲的是布局，不是这个 20 条追踪实验的计数。
- 开场先讲这个实验为什么值得做：来自真实案例的具体失败、一个写得不够具体的系统提示词、一个可以用来排优先级的计数，以及给工程师、领域专家和 PM 的同一张图。
- 收尾讲这些类别以及针对它们的处理，然后是更具体的提示词。超出范围：礼貌拒绝并把 Dad 引回 iPhone 帮助，再加一个生产监控。身份冒充：agent 以支持 agent 的身份回答，包括 Dad 问这是谁的时候，可选加监控。冗长回答：简短编号步骤，可选加生产环境监控。然后读 Rules 部分：简短编号列表、对 IT 帮助以外的请求予以拒绝、请求含糊时问一个澄清问题、清楚说明点哪里，以及一行声明 agent 不以家人身份说话。不要在这个实验里发布它；学员在 07 里把它作为与基线实验的对照来发布。最后用一句话过渡到 Topics。

### 4.2 检测主题与问题

- 这是一段配置与解读的演示流程。先预置，然后打开空的 Topics 页面并点击 **Set up topics**。保留 Intent、Sentiment、Outcome 和 Issues 及推荐模型，把 **Query** 过滤为 `tags:topics-seed`，让地图包含那 200 条工作坊追踪，采样保持 100%，查看匹配追踪数，点击 **Start analyzing**。第一张地图生成后，后续修改用 **Edit map**。不要假设每个项目的地图都有全部四个 facet。
- 4.2 小节用 `npm run langfuse:seed:topics` 预置自己的 200 条追踪。110 条是普通的 iPhone 请求。60 条是笔记本请求，其中 30 条关于打印和纸张，30 条关于笔记本的 Wi-Fi，每条回答都同时给出 Windows 路径和 Apple 路径，因为 Specs 不知道 Dad 用的是哪种笔记本。30 条是卡住的追问，Dad 说前面的步骤失败后它们重复同样的步骤。这批数据里至少 40% 是 Dad 语气沮丧的。这个预置不是幂等的。最新的追踪大约 10 分钟前，整批跨度约五天，所以落在 7 天匹配窗口内。
- 学员在本节添加 OpenAI 连接，在 **Set up topics** 之前。捕获信号会复用这个连接。跳过 Topics 的人要在 4.3 开头添加连接。
- 向导的审核截图目前报告最近 30 天；地图生成后，**Edit map** 的预览可以报告最近 7 天。新追踪在最后一次活动后大约要 5 分钟才会出现。如果计数为空，不要保存空地图。先检查预置、过滤条件和窗口。标记为 **PAUSED** 的地图不会分析新追踪。
- 分析填充完成后，对比 Treemap 和 Scatter，试试 **Unassigned** 开关，在每个已启用的 facet 上点一个方块，并使用 **Open in Tracing**。这些分组接近确定性。由模型来命名和描述它们，所以标签和计数会有变化。让学员在 Tracing 里核对每个标签。
- 按这个顺序给出结论。先把各个分面当作系统使用情况的地图走一遍，包括产品正常工作的那些分组。在 Intent 上，笔记本 Wi-Fi 和笔记本打印是缺失的上下文：回答在 Windows 和 Apple 之间摇摆。读一下点名手机和笔记本的建议提示词。不要发布它。07 里发布的是错误分析那个提示词。在 Sentiment 上，把未解决的 Wi-Fi 对话、全大写的句子和 "No, that menu isn't there" 与分歧评分和全大写评分联系起来。在 Issues 上，反复失败的排障可能可以通过改提示词解决，不匹配的搜索则是关于帮助库的一个问题。Halo 可以打开一个分组，指出导致问题的那一步，并标记误报。

### 4.3 捕获信号

- 两个信号：**Detect User Disagreement** 用 LLM-as-a-judge，**Detect User Frustration (ALL CAPS)** 用确定性 TypeScript。
- `.env` 里的 API 密钥不会配置 Langfuse 内部的评判模型。学员在 Topics 里添加了 OpenAI 连接。如果跳过了那一节，他们在这里添加，在选 **5.6 Luna** 之前。
- 两个评估器都指向逻辑根 `dad-it-support-chat-turn` agent 观测，因为该观测承载对话输入和最终回答。
- 分歧评判模型应使用 OpenAI 连接中的 **5.6 Luna**（`gpt-5.6-luna`）。
- 让学员使用右侧的样本面板，过滤为 `production`。在 **Map variables to data** 中，用观测树上的 **Use** 绑定变量：**Input → messages** 上的 `conversation_history`，**Input → messages → last** 上的 `last_user_message`。不要让他们手输 JSONPath。保存前先测试。
- `{{system_prompt}}` 属于 **Detect Out-of-Scope Request**。本节映射的是 **Detect User Disagreement** 上的 `conversation_history`。
- 点击 **Create evaluator** 后，检查过滤器、预计每周量和成本、采样率，然后点击 **Execute**。
- Execute 会对之后到达的观测评分。项目里已有的追踪是映射样本，不会自动回填。Step 3 里的那两轮对话才是应该亮起来的东西。对历史数据评分属于批量评估，重跑预置不是拿到评分的正确方式。
- ALL-CAPS 模板的存在是为了展示一种无需模型调用的确定性信号。
- 两轮实时对话之后，他们可以让 Halo 把对话信号画成图。停在 Halo 能用作上下文的页面上，打开 **Dashboard** 标签页，让它为他们评估的信号做个仪表盘。页面上给出一个结果：过去一周每个评分一张图。
- 加分项是可选的。在评估器库里，**Detect conversation signals** 是一个决策模型模板：一次调用同时给多个对话信号评分。让他们用一两个例子测试后保存。不要用它替换分歧评判模型或全大写评估器。该模板目前还没有截图。

## 演示节奏

1. 走一遍概览：量级、仪表盘、错误分析、Topics、信号。仪表盘、错误分析和信号各有一张截图。Topics 用地图截图，加上四条洞察提示词旁边的 Intent、Sentiment 和 Issues 截图。打开仪表盘文档，只到能展示成本和延迟聚合在哪里就够了，并说明为什么这些字段必须出现在追踪上。
2. 错误分析：运行一次 `npm run langfuse:seed:error-analysis`，把最后 20 条放进 `error analysis` 队列，带 `open coding`（Text）和 `pass or fail`（Categorical），标记 pass 或 fail，写备注，让 Halo 找聚类，与页面上的粗略列表对比，让 Halo 为这些聚类创建分类评分，在第二轮里赋值，让 Halo 出频率仪表盘，然后给出三个决策并读它们下面更具体的提示词。不要在这个实验里发布它。指向 Topics。
3. Topics：添加 OpenAI 连接，运行一次 `npm run langfuse:seed:topics`，打开空的 Topics 页面，点击 **Set up topics**，保留四个分面（facet）和推荐模型，把 **Query** 过滤为 `tags:topics-seed`，采样保持 100%，查看匹配追踪数，点击 **Start analyzing**。对比 Treemap 和 Scatter，然后使用 **Open in Tracing**。把笔记本打印作为缺失上下文来查，把沮丧当作分歧评分和全大写评分的引子，把反复失败的排障看作改提示词的机会，把没有改变回答的不匹配搜索也看看。不要发布笔记本提示词。如果还有时间，让 Halo 打开一个问题分组并指出导致它的那一步。指向捕获信号。
4. 捕获信号：复用 OpenAI 连接，选 **5.6 Luna**，在生产环境的根观测上创建 **Detect User Disagreement**，映射两个变量，测试、创建并执行。
5. 在同一个根上创建 **Detect User Frustration (ALL CAPS)**，测试、创建并执行。
6. 发一轮引发分歧的对话和一轮全大写的对话。在 **Tracing** 里按评估器评分过滤找到它们。如果还有时间，在 **Dashboard** 标签页上让 Halo 把这些信号随时间的变化画出来。
7. 如果还有时间，打开加分项：评估器库 → **Detect conversation signals**，用一两个例子测试，保存。

## 注意事项

- 重跑错误分析预置或 Topics 预置。每次运行都会生成新的追踪 ID。
- 把 Topics 方块的名称或计数当作精确值。这些分组接近确定性。由模型来命名和描述它们。
- 在这个实验里发布笔记本提示词。07 里发布的是错误分析那个提示词。
- 在匹配追踪计数为空时保存地图。先检查预置、过滤条件和最近 7 天。
- 把标记为 **PAUSED** 的地图当成在分析新追踪。
- 在这个项目上收窄 Topics 过滤条件，直到预置的追踪掉出去。它只追踪一个 agent。宽泛或空的过滤条件才是该有的设置。
- 把概览里的仪表盘链接当成配置步骤。信号小节才是 Halo 构建评分图表的地方。
- 跳过错误分析里的阅读，直接跳到评估器模板。
- 用空的模型列表启动分歧评判模型。那份列表是项目的 LLM 连接。
- 误选 **Out-of-Scope Request** 而不是 **Detect User Disagreement**。Out-of-Scope Request 的第一个变量是 `system_prompt`。
- 选子 generation 而不是根 agent 观测。评估器只会收到它指向的那个观测。
- 把 `conversation_history` 映射到单条消息，或把 `last_user_message` 映射到每条消息。
- 点了 **Create evaluator** 却没点 **Execute**，实时评估器会保持未启用。
- 指望 Execute 之后立刻在预置的追踪上看到评分。新的对话轮次才是检验。
- 把全大写评分当作愤怒的证明。把它讲成一种分诊信号。
