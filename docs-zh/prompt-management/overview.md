---
title: 概述
seoTitle: "开源提示词管理"
description: 在 Langfuse（开源）中管理与版本化你的提示词。获取时由 Langfuse SDK 缓存，以实现低延迟。
---

# 提示词管理

提示词管理是一种系统性方法，用于为你的 LLM 应用存储、版本化和获取提示词。你不必在应用代码中硬编码提示词，而是集中在 Langfuse 中管理它们。

  ![提示词管理界面，展示版本历史、production 标签、结构化指令、变量以及可复用的提示词引用](https://langfuse.com/images/docs/prompt-management.png)

[**观看这段演示**](https://langfuse.com/watch-demo)，了解 Langfuse 提示词管理以及如何把它接入你的应用。

### 让提示词更新与代码部署解耦

在大多数 LLM 应用中，**提示词迭代与代码部署**由**不同的人**负责。产品经理和领域专家迭代提示词，而工程师负责部署。

如果提示词写在代码里，一个简单的文案改动也需要工程师参与、代码评审和完整的部署流程，原本 2 分钟就能完成的更新会变成数小时甚至数天的等待。

当提示词放在 Langfuse 中时，非技术团队成员可以直接在 UI 里更新，你的应用会自动获取最新版本。这种**关注点分离**意味着**提示词更新即时生效**，不需要工程师介入，也不需要触发部署。

### 没有延迟，也没有可用性风险

**Langfuse 提示词管理不会给你的应用增加延迟**。提示词由 SDK 缓存在客户端，因此获取提示词就像从内存读取一样快。详见[缓存文档](https://langfuse.com/docs/prompt-management/features/caching)。

## 快速开始

先从[添加你的第一个提示词](https://langfuse.com/docs/prompt-management/get-started)到 Langfuse 开始，再把它接入你的应用。你可以在 UI 中从零创建提示词，也可以从应用中导入已有提示词。

花点时间了解核心概念：[提示词类型、版本控制、标签与配置](https://langfuse.com/docs/prompt-and-skill-management/concepts)。

当提示词已经在 Langfuse 中并在应用里使用时，你可以做以下几件事，充分发挥 Langfuse 提示词管理的价值：

- [把提示词关联到追踪](https://langfuse.com/docs/prompt-management/features/link-to-traces)，按提示词版本分析表现
- [使用版本控制与标签](https://langfuse.com/docs/prompt-management/features/prompt-version-control)，管理跨环境的部署

想找特定主题？在 _Features_ 下查看相应指南。

**从 Langfuse 开始** [注册](https://langfuse.com/cloud)
