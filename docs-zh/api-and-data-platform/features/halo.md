---
title: Halo
description: 在 Langfuse UI 中直接使用与外部编码 agent 相同的 Langfuse 项目工具。
sidebarTitle: Halo
---

# Halo

**这个功能在哪里可用？**

| 方案        | 可用性     |
| ----------- | ---------- |
| Hobby       | 可用       |
| Core        | 可用       |
| Pro         | 可用       |
| Enterprise  | 可用       |
| Self Hosted | 公开测试版 |

**自托管：** Halo 从 `>=v4.28.0` 版本起处于公开测试阶段，需要实例级的 Langfuse AI 模型和一个 worker 队列消费者。参见
[自托管设置](https://langfuse.com/self-hosting/configuration/halo)。

Halo 是 Langfuse 的助手，用来探索你的项目数据，并在你批准后于 Langfuse 中执行操作。你可以询问追踪、观测、会话和指标，也可以让它创建数据集、仪表盘和其他资源。它把外部编码 agent 可用的同一套 Langfuse 项目工具带进了 Langfuse UI。

_[视频：Halo 简介](https://static.langfuse.com/docs-videos/halo-video-v14.mp4)：产品介绍，配乐，无旁白。在追踪页面上，Halo 以侧边面板打开，并给出「分析失败模式」「回顾近期活动」「调查异常模式」等建议。随后的示例提示词包括：「查看最近 7 天的追踪，有什么有意思的地方？」「设置一个评估器来捕捉用户挫败感」「帮我创建一个仪表盘」「帮我优化我的 agent 的成本」。结尾画面显示 ⌘ I 可以打开 Halo。_

## 你可以做什么

对于 Langfuse 内部的工作，用 Halo 完成你原本会交给外部 agent 的调查与资源管理任务：

| 目标                     | 示例提示词                                        |
| ------------------------ | ------------------------------------------------- |
| 调查你的数据             | 「昨天哪些追踪的延迟最高？」                      |
| 大规模分析错误           | 「拉取最近 7 天失败的观测，并对主要错误做聚类。」 |
| 创建资源                 | 「用上周失败的 generation 创建一个数据集。」      |
| 监控性能                 | 「为最近 7 天的错误率和 p95 延迟建一个仪表盘。」  |
| 在 Langfuse 中导航       | 「打开追踪表格，筛选出今天的错误。」              |
| 了解 Langfuse 的工作方式 | 「我该怎么设置评估器？」                          |

- [优化成本](https://static.langfuse.com/docs-videos/halo-cost-optimization.mp4)：Halo 按工作流拆解最近 30 天的支出，返回一张节省机会表，列出预估节省金额、投入与质量风险，并给出建议的执行顺序。
- [创建仪表盘](https://static.langfuse.com/docs-videos/halo-create-dashboard.mp4)：Halo 读取项目的追踪与评分，在创建组件前只询问一次审批，然后构建一个包含成本、会话、质量信号、延迟、按步骤划分的错误以及工具使用情况的仪表盘。
- [开始使用评估](https://static.langfuse.com/docs-videos/halo-get-started-with-evals.mp4)：Halo 会问两个配置问题，检查现有评分与观测，推荐需要跟踪的质量信号，并拆分为 Langfuse 评估器与应用程序代码两部分。
- [调查并修复回归](https://static.langfuse.com/docs-videos/halo-walkthrough-boris.mp4)：Halo 把上升的用户不认同追溯到一份过期的生产提示词，用有争议的追踪测试更新的提示词版本，并在审批后将其提升到生产环境。

## 工作原理

Halo 使用与外部 agent 可连接的、相同的 [Langfuse MCP server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server) 项目工具，外加文档搜索和沙箱内的代码执行。应用内体验还补充了你当前的 UI 上下文（你正在查看的追踪、观测、会话或仪表盘，以及你的姓名、浏览器语言和时区）、后台执行、通知和 Langfuse 内的审批。

它可以：

- 查询追踪、观测、会话和指标。
- 在沙箱中用代码处理大规模观测集合。
- 创建或更新数据集、仪表盘、组件、提示词和评分配置。
- 把你直接链接到 Langfuse 中经过筛选的视图和相关页面。

### 操作审批

Halo 在更改数据或配置前会暂停等待你审批。**始终批准** 允许某个工具在当前对话中运行而不再询问。Halo 的权限限于你在当前项目中已有的权限。审批不会授予额外访问权限。

### 后台运行

运行不依赖你的浏览器继续执行，因此你可以继续使用 Langfuse 或开始另一个对话。

### 会话历史

Halo 对话按用户和项目分别保存，方便你回到之前的对话。

对话遵循项目的[数据保留策略](https://langfuse.com/docs/administration/data-retention#halo-conversations)，从每个对话的最后更新时刻算起。过期对话被删除时，其运行和事件也会一并删除。清理会等待未完成的运行和凭证清理，因此到期时删除不会立即发生。禁用 Halo 不会暂停保留期。

## 数据隐私与安全

Halo 遵循与其他 [Langfuse AI 功能](https://langfuse.com/security/ai-features)相同的数据处理模型：

- 在 Langfuse Cloud 上，模型请求使用你所在 [Langfuse 数据区域](https://langfuse.com/security/data-regions)中由 Langfuse 托管的 Amazon Bedrock。在自托管部署中，请求使用你配置的实例 Langfuse AI 模型。
- 访问范围限定为已登录用户和当前项目。
- 组织管理员和所有者可以分别启用或禁用用于改进产品与服务的 AI 功能追踪。

## 限制

Halo 可能误解问题，或返回不完整的结果。请核实重要的回答，并在批准前审查它提议的操作。

## 反馈

你可以对 Halo 的回答提交点赞或点踩反馈。如果启用了 AI 功能追踪，反馈可能会用于改进产品与服务。你也可以在我们的[反馈讨论](https://github.com/orgs/langfuse/discussions/14196)中分享想法。

## 相关资源

- [自托管 Halo 设置](https://langfuse.com/self-hosting/configuration/halo)
- [AI 功能安全](https://langfuse.com/security/ai-features)
- [Langfuse MCP Server](https://langfuse.com/docs/api-and-data-platform/features/mcp-server)
- [Langfuse Agent Skill](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)
- [Halo 发布公告](https://langfuse.com/changelog/2026-06-19-langfuse-assistant-public-beta)
- [分享 Halo 反馈](https://github.com/orgs/langfuse/discussions/14196)
