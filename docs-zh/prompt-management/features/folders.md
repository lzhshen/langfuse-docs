---
title: 文件夹
seoTitle: "提示词文件夹"
sidebarTitle: 文件夹
description: "把提示词归入虚拟文件夹，按用途分组相似的提示词。使用文件夹层级来大规模管理提示词库。"
---

# 提示词文件夹

提示词文件夹帮你把提示词整理成逻辑分组。随着提示词库增长，文件夹让相关的提示词聚在一起，可以按功能、团队、环境，或任何适合你工作流的结构来分组。

要创建文件夹，在提示词名称中加入斜杠（`/`）。UI 会自动把每一段以 `/` 结尾的部分显示为文件夹。这样你就能按文件夹来组织结构。

**注意**：通过 Python SDK 访问文件夹中的提示词需要 `langfuse >= 3.0.2`。

## 创建文件夹

在 Langfuse UI 中，给提示词名称加一个斜杠（`/`）即可创建文件夹。

_[视频：在文件夹中组织提示词](https://static.langfuse.com/docs-videos/prompt-folders.mp4)：Prompts > “New prompt”：把它命名为 onboarding/welcome-email（斜杠会创建文件夹），输入提示词文本并点击“Create prompt”。回到 Prompts 列表，onboarding 文件夹会出现；打开它就能看到 welcome-email。_
