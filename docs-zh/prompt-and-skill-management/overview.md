---
title: 概述
seoTitle: "开源提示词与 Skill 管理"
description: 在 Langfuse（开源）中管理并版本化提示词与 agent skill。无需重新部署应用即可更新。
---

# 提示词与 Skill 管理

提示词/skill 管理是一种系统性方法，用于存储、版本化和检索 LLM 应用的指令。你不必把提示词和 skill 硬编码在应用代码里，而是在 Langfuse 中集中管理。

提示词是你的应用为调用模型而编译的文本或对话模板。skill 是 `SKILL.md` 文件中的任务指令，可附带配套文件，agent 在任务需要时加载。参考[提示词与 skill 一览](https://langfuse.com/docs/prompt-and-skill-management/concepts#prompts-and-skills-at-a-glance)来决定用哪一种。

**提示词**

  ![Prompt Management 展示了版本历史、生产标签、结构化指令、变量和可复用的提示词引用](https://langfuse.com/images/docs/prompt-management.png)

**Skill**

  ![Skill Management 展示了 skill 的版本历史、生产标签、SKILL.md 指令和配套的参考文件](https://langfuse.com/images/changelog/2026-11-03-skill-management-editor.png)

[**观看这段演示**](https://langfuse.com/watch-demo)，了解 Langfuse 提示词管理以及如何把它集成到你的应用中。

## 让提示词与 skill 更新不再依赖代码部署

在多数 LLM 应用中，**迭代指令**和**部署代码**由**不同的人**负责。产品经理和领域专家迭代提示词与 skill，工程师则负责部署。

当提示词和 skill 写在代码里时，改一段文字就需要工程师介入、代码评审和完整的部署周期，两分钟就能完成的更新要等上几小时甚至几天。

当提示词和 skill 放在 Langfuse 中，非技术团队成员可以直接在 UI 里更新，而你的应用拉取带 `production` 标签的版本。这种**关注点分离**意味着**你可以交付提示词与 skill 更新，既不需要工程师介入，也不触发部署**。

## 没有延迟，也没有可用性风险

**Langfuse 提示词与 Skill 管理不会给你的应用增加延迟**。提示词由 SDK 在客户端缓存，读取速度与读内存相当。详情参见[缓存文档页](https://langfuse.com/docs/prompt-management/features/caching)。用 CLI 安装的 skill 是 agent 从磁盘读取的文件，加载时不会调用 Langfuse。

SDK 不缓存 skill。每次通过 SDK 或 API 获取 skill 都是一次对 Langfuse 的请求，因此会增加网络耗时，并依赖 Langfuse 可用。按哈希缓存文件内容，以便在多次请求间复用（[按需获取文件](https://langfuse.com/docs/skill-management/get-started#api-fetch)）。用 CLI 安装的 skill 会保持已安装的版本，直到你运行 [`langfuse skills update`](https://langfuse.com/docs/skill-management/get-started#restore-or-update)。

## 快速开始

先在 Langfuse 中[添加第一个提示词](https://langfuse.com/docs/prompt-management/get-started)或[创建第一个 skill](https://langfuse.com/docs/skill-management/get-started)，再把它接入你的应用。你可以在 UI 中从零创建提示词与 skill，也可以从应用中导入已有的。

花点时间理解核心概念：[提示词类型、skill 结构、版本与标签](https://langfuse.com/docs/prompt-and-skill-management/concepts)。

当提示词或 skill 已在 Langfuse 中并在应用里使用后，你可以做几件事来充分发挥 Langfuse 提示词与 Skill 管理的作用：

- 把[提示词](https://langfuse.com/docs/prompt-management/features/link-to-traces)和 [skill](https://langfuse.com/docs/skill-management/tracing)关联到追踪，按提示词版本分析性能，并查看 agent 加载了哪些 skill 版本
- 用版本控制与标签管理不同环境中的部署：[提示词](https://langfuse.com/docs/prompt-management/features/prompt-version-control)与 [skill](https://langfuse.com/docs/skill-management/version-control)

想找特定内容？到 _功能_ 下查看具体主题的指南。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)
