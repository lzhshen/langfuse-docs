---
title: 通过 UI 添加评分
description: 在 Langfuse UI 中为追踪和观测添加评分，记录人在回路中的评估结果。
sidebarTitle: 通过 UI 添加评分
---

# 通过 UI 手动添加评分

通过 UI 添加[评分](https://langfuse.com/docs/evaluation/scores/overview)是一种人工的[评估方法](https://langfuse.com/docs/evaluation/core-concepts#evaluation-methods)。它用于协作式地为追踪、会话和观测添加评估评分。

_[视频：手动为 generation 评分](https://static.langfuse.com/docs-videos/2025-12-19-manual-scoring.mp4)：追踪详情中选中一个 generation。点击观测顶栏的「Annotate」，用「Add score」添加 Accuracy 和 Helpfulness 两个评分配置，为 Accuracy 选择「Correct」，为 Helpfulness 输入 4。评分会自动保存。_

你也可以使用[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)来简化处理大批量追踪、会话和观测的审阅工作。

## 为什么要通过 UI 手动添加评分？

- 让多名团队成员人工审阅数据，借助各自的专长提升准确度。
- 标准化的评分配置和评判标准，确保不同工作流和评分类型下的数据标注保持一致。
- 人工基线为其他评分提供参照点，也让你能从生产日志中筛选出高质量数据集。

## 分步设置

<Steps>
### 创建评分配置

要在 UI 中添加评分，你至少需要设置一个评分配置。详情参见[如何创建和管理评分配置](https://langfuse.com/faq/all/manage-score-configs)。

### 添加评分

在追踪、会话或观测的详情页点击 `Annotate`，打开标注表单。

![标注](https://langfuse.com/images/docs/trigger_annotation.png)

### 选择要使用的评分配置

![标注](https://langfuse.com/images/docs/select_score_configs.png)

### 设置评分值

![标注](https://langfuse.com/images/docs/set_score_values.png)

### 添加评分评论（可选）

![标注](https://langfuse.com/images/docs/scores_comment.png)

### 查看评分

要查看你在追踪或观测上新添加的评分，请**点击**追踪或观测详情页上的 `Scores` 标签页。

![评分详情表格](https://langfuse.com/images/docs/see_created_scores.png)

</Steps>

## 为实验添加评分

当你[通过 UI 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)或通过 [SDK](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk) 运行实验时，可以直接在实验对比视图中标注结果。

**前提条件：**

- 为你想要评估的维度设置[评分配置](https://langfuse.com/faq/all/manage-score-configs)
- 执行一次[通过 UI 的实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)或[通过 SDK 的实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)，生成待审阅的结果

  ![在对比视图中标注](https://langfuse.com/images/changelog/2025-10-23-annotate-compare-view-overview.png)

对比视图保留完整的实验上下文：你审阅每一条条目时，输入、输出和自动评分都会显示。添加标注评分时汇总指标会同步更新，让你能跟踪整个实验的进展。

## GitHub 讨论
