---
title: Playground
seoTitle: "LLM Playground"
description: 在 LLM Playground 中测试、迭代并对比不同的提示词与模型。
sidebarTitle: Playground
---

# LLM Playground

直接在 Langfuse Prompt Playground 中测试并迭代你的提示词。调整提示词与模型参数，观察不同模型如何响应这些输入变化。这样你就能快速迭代提示词，为你的 LLM 应用优化出最佳结果，而无需在工具之间切换，也无需写任何代码。

![Langfuse Playground 并排对比两个已执行的支持类提示词变体，模型输出已完成](https://langfuse.com/images/docs/playground-overview.png)

## 核心功能

### 并排对比视图

并排对比多个提示词变体。你可以一次性执行全部变体，也可以只关注单个变体。每个变体各自保留独立的 LLM 设置、变量、工具定义与占位符，因此每一次改动的影响你都能立刻看到。

_[视频：在 Playground 中并排对比提示词](https://static.langfuse.com/docs-videos/playground-side-by-side-comparison.mp4)：Playground 只有一个窗口。点击“New split window”复制它，打开副本的“Variables”，把语言从 typescript 改成 go，然后点击“Run All”同时运行两个窗口并对比输出。点击“Remove window”关闭副本。_

### 在 Playground 中打开你的提示词

你可以在 Playground 中打开用 [Langfuse Prompt Management](https://langfuse.com/docs/prompt-management/get-started) 创建的提示词。

_[视频：在 Playground 中打开提示词](https://static.langfuse.com/docs-videos/playground-open-prompt.mp4)：Prompts > movie-critic，版本 3。点击“Playground” > “Fresh playground”，在 Variables 面板中填写变量 criticlevel（expert）和 movie（Dune: Part Two），然后点击“Submit”，在 Output 中得到模型的回答。_

### 把你的提示词保存到提示词管理

当你对提示词满意时，点击保存按钮即可把它保存到 Prompt Management。

_[视频：把 Playground 中的提示词保存到 Prompt Management](https://static.langfuse.com/docs-videos/playground-save-prompt.mp4)：Playground 中有一个 chat 提示词。在窗口标题栏点击“Save as prompt” > “Save as new prompt”。新建提示词表单会带着 Playground 的消息打开；输入名称 movie-critic-chat，保留勾选的“Set the production label”，然后点击“Create prompt”。页面会跳到版本 1，并带有 production 和 latest 标签。_

### 在 Playground 中打开一次 generation

你可以在 Playground 中打开来自 [Langfuse Observability](https://langfuse.com/docs/observability) 的一次 generation：在追踪中选中该 generation，然后选择 **Add to** → **Playground** → **Fresh playground**。Playground 会带着该 generation 的消息与模型设置打开。

_[视频：在 Playground 中打开一次 generation](https://static.langfuse.com/docs-videos/playground-open-generation.mp4)：追踪详情中选中了 qa-answer 这个 generation。点击观测标题栏里的“Add to” > “Playground” > “Fresh playground”；Playground 会带着该 generation 的 system 与 user 消息以及模型设置打开。点击“Submit”重新运行它。_

### 工具调用与结构化输出

Langfuse Playground 支持工具调用与结构化输出 schema，让你能够定义、测试并校验依赖工具调用、要求特定响应格式的 LLM 执行。

目前，Langfuse 只支持在 Playground 中打开 OpenAI ChatML 格式的工具类型观测。如果你希望支持
更多格式，欢迎把需求提交到我们的[公开
路线图](https://langfuse.com/ideas)。

_[视频：在 Playground 中调用工具](https://static.langfuse.com/docs-videos/playground-tool-calling.mp4)：Playground 中有一条支持类的 system 消息和一个客户问题。打开“Tools” > “Create new tool”，定义 get_order_status，写好描述和 order_id 的 JSON schema，然后保存；该工具会挂到窗口上。点击“Submit”：Output 中会显示带 order_id A-21007 的工具调用。_

**工具调用**

- 用 JSON schema 定义自定义工具
- 通过模拟工具响应，实时测试依赖工具的提示词
- 把工具定义保存到你的项目

**结构化输出**

- 用 JSON schema 约束响应格式
- 把 schema 保存到你的项目
- 从使用结构化输出的 OpenAI generation 直接跳转到 Playground

### 添加提示词变量

你可以在 Playground 中添加提示词变量，模拟提示词的不同输入。

![Playground 变量面板，包含一个支持类提示词的 context 与 customer-question 值](https://langfuse.com/images/docs/playground-variables.png)

### 使用你喜欢的模型

在 Langfuse 项目设置中为想用的模型添加 API 密钥，即可使用你喜欢的模型。了解如何[配置 LLM 连接](https://langfuse.com/docs/administration/llm-connection)。

![Playground 的模型高级设置，包含 temperature、输出 token 上限、Top P 以及额外的提供商选项](https://langfuse.com/images/docs/playground-model-selection.png)

此外，许多 LLM 提供商允许在调用模型时传入额外参数。在模型选择下拉菜单中打开“Additional Options”后，你就可以在 Playground 中传入这些参数。更多信息请阅读[关于额外提供商选项的文档](https://langfuse.com/docs/administration/llm-connection#advanced-configurations)。

## 相关资源

- 要在数据集上对提示词与模型变体做结构化回归测试，请使用[实验](https://langfuse.com/docs/evaluation/core-concepts#experiments)。

## GitHub 讨论
