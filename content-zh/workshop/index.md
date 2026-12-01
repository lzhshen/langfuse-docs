---
title: "Langfuse 工作坊：端到端的 AI 工程循环"
description: "这是一个基于小型 TypeScript 示例应用的分步 Langfuse 工作坊：Dad IT Support Agent。工作坊用 Langfuse 覆盖完整的 AI 工程循环..."
shortTitle: "概述"
---

<img width="2400" height="600" alt="hero-b (1)" src="https://github.com/user-attachments/assets/a8fa4fbf-fd68-4167-acc4-0f68497602b3" />

# Langfuse 工作坊：端到端的 AI 工程循环

> **工作坊源文件**
>
> 工作坊材料维护在公开仓库 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 中。可运行的应用、检查点分支和本地环境准备都使用该仓库。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/README.md)

这是一个基于小型 TypeScript 示例应用的分步 Langfuse 工作坊：Dad IT Support Agent。工作坊用 Langfuse 覆盖完整的 AI 工程循环：追踪、提示词管理、监控、数据集、实验和评估。

本工作坊是 [Langfuse Academy](https://langfuse.com/academy) 中许多概念的动手版本。相关补充材料在对应章节中单独指出。

你可以只靠学员课程独立完成工作坊，也可以用讲师备注把同样的内容讲给一群人。

> ⚠️ 请使用 **Langfuse Cloud**，这样才能用到本工作坊介绍的最新功能。自托管实例可能版本较旧，与课程内容不一致。
>
> 确认你的组织已开启 **AI Features**。新组织通常默认开启，除非有人手动关闭。如果看不到 **Halo**，由 owner 或 admin 在 **Organization Settings → General → AI Features** 下重新开启。

## 面向学员

从 [`docs/learner/`](learner/00-setup.md) 中的学员课程开始。每节课都会告诉你该检出哪个检查点、要在代码里改什么或在 Langfuse 里配置什么，以及如何验证结果。

如果你想做下面这些事，就走学员路径：

- 从一个真实的 LLM 应用打出第一条追踪，并看懂眼前的内容。
- 把提示词搬进 Langfuse，让改动有版本记录并与追踪关联。
- 读懂生产环境里的追踪：成本与延迟、错误分析、主题和信号。
- 构建评估数据集、运行实验，并用证据评估改动。
- 查看一套完整的 TypeScript 参考实现，从中借鉴写法。

不需要讲师。学员课程足够完整，可以按自学模式跑完整个工作坊。

## 面向讲师

讲师指南面向想把 Langfuse 教给别人的人。带现场工作坊、录制讲解视频，或者为团队改写材料时，把 [`docs/instructor/`](instructor/00-setup.md) 中的备注和学员课程对照着用。

我们还准备了工作坊筹备指南和幻灯片：[`docs/preparation_and_materials/`](https://github.com/langfuse/langfuse-workshop/tree/main/docs/preparation_and_materials)。

工作坊不依赖讲师。讲师备注补充教学要点、演示节奏、环境准备提醒和常见坑；独自完成工作坊的人不需要它们。

## 工作坊范围

示例应用是一个小型网页聊天，Dad 打开聊天来获取 iPhone 使用帮助。agent 名叫 **Specs**，用分步说明作答。底层就是一个普通的 OpenAI 工具调用循环，带两个本地工具。

![AI 工程循环](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/AI-engineering-loop.png)

![Dad IT Support Agent 示例应用：Specs 向 Dad 打招呼、建议按钮，以及 iPhone 侧边面板。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/sample_app.png)

`main` 包含完整的参考应用和当前的工作坊文档。用它查看最终实现，或把自己的成果和终态对照。练习本身从各个检查点标签开始。

## 模块

| 步骤 | 学员课程                                      | 讲师备注                                       | 检查点                            | 你将学到                                                   |
| ---- | --------------------------------------------- | ---------------------------------------------- | --------------------------------- | ---------------------------------------------------------- |
| 00   | [环境准备](learner/00-setup.md)               | [讲师备注](instructor/00-setup.md)             | `checkpoint/00-setup`             | 密钥、安装、运行应用。                                     |
| 01   | [基础应用](learner/01-base-app.md)            | [讲师备注](instructor/01-base-app.md)          | `checkpoint/01-base-app`          | 浏览运行中的应用。不需要写代码。                           |
| 02   | [追踪](learner/02-tracing.md)                 | [讲师备注](instructor/02-tracing.md)           | `checkpoint/02-tracing`           | 记录 agent 的每一步：generation、agent 根节点、工具 span。 |
| 03   | [提示词管理](learner/03-prompt-management.md) | [讲师备注](instructor/03-prompt-management.md) | `checkpoint/03-prompt-management` | 把 system prompt 搬进 Langfuse。                           |
| 04   | [监控](learner/04-monitoring/index.md)        | [讲师备注](instructor/04-monitoring.md)        | `checkpoint/04-monitoring`        | 读懂生产环境里的追踪：仪表盘、错误分析、主题和信号。       |
| 05   | [构建评估数据集](learner/05-dataset.md)       | [讲师备注](instructor/05-dataset.md)           | `checkpoint/05-dataset`           | 确定要评估什么，并基于错误分析构建数据集。                 |
| 06   | [实验](learner/06-experiments.md)             | [讲师备注](instructor/06-experiments.md)       | `checkpoint/06-experiments`       | 让 agent 跑数据集，并给每一条打分。                        |
| 07   | [评估](learner/07-evaluation.md)              | [讲师备注](instructor/07-evaluation.md)        | `checkpoint/07-evaluation`        | 改动一处，重跑数据集，比较各次运行。                       |
| 08   | [总结](learner/08-wrap-up.md)                 | [讲师备注](instructor/08-wrap-up.md)           | `checkpoint/08-wrap-up`           | 把这套循环用到你自己的应用上。                             |

## 如何完成工作坊

`main` 是完整的参考实现。动手练习时，检出你要开始的那节课指定的检查点，补上缺少的改动，验证结果后再继续。

`checkpoint/00-setup` 和 `checkpoint/01-base-app` 故意包含同一个未接入追踪的基础应用。环境准备用它验证密钥、依赖和端口；基础应用用它熟悉项目。追踪从 `02-tracing` 开始。

工作坊服务端和 npm 辅助脚本把仓库的 `.env` 当作 Node 侧的唯一事实来源。其他项目在 shell 里的导出不会覆盖 `.env`，所以工作坊密钥、Langfuse host、提示词标签和数据集名称都在这个文件里改。

工作坊规模不大，一次坐下就能做完；如果你只关心循环中的某一部分，每个模块也都可以单独使用。

## 仓库结构

- [`docs/learner/`](learner/00-setup.md) 包含自学式的工作坊课程。
- [`docs/instructor/`](instructor/00-setup.md) 包含讲授同样课程的讲师备注。
- [`docs/images/`](https://github.com/langfuse/langfuse-workshop/tree/main/docs/images) 包含按课程分组的截图和示意图。
- [`src/`](https://github.com/langfuse/langfuse-workshop/tree/main/src) 包含示例应用。
- [`scripts/`](https://github.com/langfuse/langfuse-workshop/tree/main/scripts) 包含后续课程用到的数据集与提示词辅助脚本。

## 接下来读什么

- 从 [`docs/learner/00-setup.md`](learner/00-setup.md) 开始，按顺序走完各模块。
- 直接跳到你想学的那一章。
- 安装 [Langfuse skill](https://github.com/langfuse/skills)（`/langfuse`），把本工作坊的模式用到你自己的代码库里。
- 想了解每一章更宏观的材料，看 [Langfuse Academy](https://langfuse.com/academy)。

## 许可证

MIT，见 [LICENSE](https://github.com/langfuse/langfuse-workshop/tree/main/LICENSE)。
