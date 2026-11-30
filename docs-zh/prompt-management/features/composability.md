---
title: 提示词可组合性
sidebarTitle: 提示词可组合性
description: 用简单的标签格式，在你的提示词中引用其他提示词。
---

# 提示词可组合性

随着你创建越来越多的提示词，你常常会发现自己在多个提示词中重复使用相同的文本片段或指令。为了避免重复，你可以通过引用其他提示词来组合提示词。

## 为什么要使用组合提示词？

- 创建可在多个提示词中复用的、模块化的**提示词组件**
- 把通用的指令、示例或上下文**维护**在一处
- 基础提示词变更时**自动更新依赖它们的提示词**

## 快速开始

**Langfuse UI**

在 Langfuse UI 中创建提示词时，你可以使用 `Add prompt reference` 按钮向提示词中插入提示词引用。

_[视频：引用另一个提示词](https://static.langfuse.com/docs-videos/prompt-composability.mp4)：Prompts > qa-answer-with-context-chat > “New version”。点击 “Add prompt reference”，选择提示词 guidelines，按标签 production 引用它，然后点击 “Copy and close”。把复制出的 @@@langfusePrompt 标签粘贴到用户消息中，保存该版本，再打开 “Resolved prompt” 查看已内联的 guidelines。_

**SDK 与 API**

你可以按以下格式在提示词中引用其他**文本**提示词：

```bash
@@@langfusePrompt:name=PromptName|version=1@@@
```

也可以用标签代替具体版本，实现动态解析：

```bash
@@@langfusePrompt:name=PromptName|label=production@@@
```

这并不完全符合你的需求？可以看看这些相近功能：

- [变量](https://langfuse.com/docs/prompt-management/features/variables)，用于向提示词中插入动态文本
- [消息占位符](https://langfuse.com/docs/prompt-management/features/message-placeholders)，用于插入完整的消息数组而不是字符串

或者相关的 FAQ 页面：

- [我可以在运行时动态选择子提示词吗？](https://langfuse.com/faq/all/conditional-prompt-embedding)
- [我可以用 Langfuse 提示词管理来管理 Agent Skill 吗？](https://langfuse.com/faq/all/managing-skills-with-prompt-management)
- [我如何用 Langfuse 管理我的提示词？](https://langfuse.com/faq/all/prompt-management-langfuse)
- [如何按特定标签列出提示词？](https://langfuse.com/faq/all/list-prompts-by-label)
- [获取提示词时如何配置重试与超时？](https://langfuse.com/faq/all/error-handling-and-timeouts)
- [如何衡量提示词的表现？](https://langfuse.com/faq/all/how-to-measure-prompt-performance)
- [我看不到提示词的最新版本，为什么？](https://langfuse.com/faq/all/old-prompt-version-caching)
- [把 Langfuse 中的提示词管理与追踪关联起来](https://langfuse.com/faq/all/link-prompt-management-with-tracing)
- [在 Langfuse 提示词中使用外部模板库（Jinja、Liquid 等）](https://langfuse.com/faq/all/using-external-templating-libraries)
- [当我用一个不存在的标签获取提示词时会发生什么？](https://langfuse.com/faq/all/prompt-label-not-found)
- [什么是提示词工程？](https://langfuse.com/faq/all/what-is-prompt-engineering)
- [哪些角色可以编辑提示词和修改提示词标签？](https://langfuse.com/faq/all/who-can-edit-prompts-and-labels)

[再问一个问题](https://langfuse.com/docs/ask-ai)
