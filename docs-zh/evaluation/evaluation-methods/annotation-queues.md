---
title: 标注队列
description: 用全新的工作流工具轻松管理你的标注任务。创建队列，向队列添加追踪，并用简洁的界面审阅和标注 Langfuse 中的 LLM 应用追踪。
---

# 标注队列

标注队列是一种人工的[评估方法](https://langfuse.com/docs/evaluation/core-concepts#evaluation-methods)，为领域专家而设计，用来给追踪、观测或会话添加[评分](https://langfuse.com/docs/evaluation/scores/overview)和评论。

_[视频：创建并使用标注队列](https://static.langfuse.com/docs-videos/2025-12-19-annotation-queues.mp4)：Human Annotation > 「New queue」：把它命名为「Error Analysis」，添加「First Pass」评分配置，然后点击「Create queue」。在 Tracing 中选中三条追踪，在操作栏选择「Add to Annotation Queue」，并挑选「Error Analysis」。用「Process queue」打开队列，在 Annotate 面板中标注第一条条目。_

## 为什么使用标注队列？

- 手动探查应用的输出结果，并为其添加评分和评论
- 让领域专家为一小部分追踪添加评分和评论
- 添加[修正后的输出](https://langfuse.com/docs/observability/features/corrections)，记录模型本应生成的内容
- 让 LLM-as-a-Judge 评估与人工标注对齐：在[评分分析](https://langfuse.com/docs/evaluation/scores/score-analytics#human-vs-ai-annotation-agreement)中度量一致性，并用审阅者的标注[校准裁判](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)

## 分步设置

<Steps>

### 创建新的标注队列

- 点击 `New Queue` 创建新队列。
- 选择该队列要使用的 [`Score Configs`](https://langfuse.com/docs/evaluation/scores/data-model#score-config)。
- 设置 `Queue name` 和 `Description`（可选）。
- 为队列分配用户（可选）。

标注队列需要一个评分配置，用来定义标注任务的评分维度。详情参见[如何创建和管理评分配置](https://langfuse.com/faq/all/manage-score-configs#create-a-score-config)。

### 向队列添加追踪、观测或会话

创建标注队列之后，你就可以把追踪、观测或会话分配给它。

**批量选择**

要把多条追踪、会话或观测添加到队列：

1. 用复选框选中追踪、观测或会话。
2. 点击「Actions」下拉菜单。
3. 点击 `Add to queue`，把选中的追踪、会话或观测添加到队列。
4. 选择你要加入追踪、会话或观测的队列。

![标注](https://langfuse.com/images/docs/add_multiple_items_to_queue.png)

**单条条目**

要添加单条追踪、会话或观测：

1. 点击 `Annotate` 下拉菜单。
2. 选择你要加入该追踪、会话或观测的队列。

![标注](https://langfuse.com/images/docs/add_to_queue.png)

### 处理标注队列

队列中的每条条目都会显示为一个标注任务。

1. 在 `Annotate` 卡片上，为已定义的维度添加评分。
2. 点击 `Complete + next` 进入下一个标注任务，或者结束整个队列。

</Steps>

## 键盘快捷键

处理队列完全可以用键盘完成，因此你评分时无需碰鼠标。快捷键遵循「先导航、再编辑」的模式，在文本框中输入时，或对话框、下拉菜单打开时会被禁用。在队列中按 `?` 打开应用内的速查表。

| 按键                   | 操作                                  |
| ---------------------- | ------------------------------------- |
| `→` / `←`              | 队列中的下一条 / 上一条条目           |
| `↑` / `↓`              | 在评分字段之间移动（到两端时循环）    |
| `1`–`9`                | 选择分类字段或布尔字段上的第 N 个选项 |
| `Enter`                | 提交当前值，或打开下拉菜单            |
| `Esc`                  | 离开文本框，回到字段导航              |
| `Cmd`/`Ctrl` + `Enter` | 完成当前条目并进入下一条              |
| `?`                    | 打开键盘快捷键速查表                  |

字段获得焦点时，分类选项上会出现数字标记，**Mark Completed** 按钮上会显示 `⌘↵` / `Ctrl↵` 提示。评分字段的快捷键（`↑`/`↓`、`1`–`9`、`Enter`、`Esc`）在追踪、观测和会话页面上的内联 **Annotate** 抽屉中同样可用；队列导航键（`→`/`←`、`Cmd`/`Ctrl` + `Enter`）在处理队列时生效。

## 通过 API 管理标注队列

你可以通过 [API](https://api.reference.langfuse.com/#tag/annotationqueues/GET/api/public/annotation-queues) 管理标注队列。这样就能扩展并自动化你的标注工作流，或者把 Langfuse 作为[用 vibe coding 构建的自定义标注工具](https://langfuse.com/blog/2025-11-25-vibe-coding-custom-annotation-ui)的底座。
