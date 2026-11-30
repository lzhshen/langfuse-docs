---
title: 对比实验
sidebarTitle: 对比实验
description: 将应用版本与基线对比，检查单个回归，并在 Langfuse 中评审失败。
---

# 对比实验

对比实验运行，判断提示词、模型、检索或代码改动是否已可以发布。先看聚合评分，再检查变差的用例，并打开它们的追踪来弄清原因。

实验运行可以使用 Langfuse 数据集或本地数据。参见[评估现有应用](https://langfuse.com/resources/engineering/evaluate-existing-application)，了解如何在 Python 或 TypeScript 中创建两个可对比的运行，或浏览[示例项目](https://langfuse.com/docs/demo)。

## 选择可对比的运行

打开[实验](https://cloud.langfuse.com/project/~/experiments)，选中要对比的运行，然后打开对比视图。把已评审的发布运行选作基线。

![在实验表中选中三个实验运行，对比按钮可用](https://langfuse.com/images/docs/experiment-comparison-selection.png)

做发布决策时，基线和候选要使用相同的数据集版本和评估器定义。在实验元数据中记录应用的 commit、提示词或模型版本，以及评估器版本。数据集版本固定了测试数据，但不会让模型输出变得确定。

你可以对比来自不同数据源的运行，但先要确认这些用例代表相同的输入和预期输出。缺失的用例不等于通过的用例。使用本地数据时，在测试产物中保留用例标识符，这样你的 CI 策略就能显式匹配用例。

在解读结果之前先确定[发布策略](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd#release-policy)：是每个必需用例都必须通过，还是候选必须保留此前所有已批准的通过项？已知失败需要显式接受；更新的运行不会自动成为已批准的基线。

## 检查评分与输出

查看评分、成本和延迟上的差异，找出其中的取舍。平均质量的提升可能掩盖关键用例上的回归。

| 用例             | 基线 | 候选 | 决策       |
| ---------------- | ---- | ---- | ---------- |
| 标准退款政策     | 通过 | 失败 | 排查该回归 |
| 促销商品退款政策 | 失败 | 通过 | 审视该改进 |

上面两个运行的准确率都是 50%。只看平均值无法判断候选是否可以安全发布。

在对比视图中用评分阈值缩小结果范围，然后并排查看基线和候选的输出。把评分的解释与输出对照检查。如果评估器失败或没有返回结果，先解决该错误，再把对比视为完成。

_[视频：对比两个实验](https://static.langfuse.com/docs-videos/compare-experiments.mp4)：基线运行与较新运行的实验对比。摘要显示 exact_match 和 similarity 下降。搜索 “directly-ask”.scores.similarity:<0.2，只保留 similarity 低于 0.2 的条目，然后点击其中一条的 “Annotate” 并添加 Accuracy 评分，无需离开对比页面。_

## 排查并评审失败

打开失败条目的追踪。检查应用输出，以及产生该输出的中间检索、模型调用或工具。例如，退款时限回答错误，可能来自检索到的过时政策文本，也可能来自模型忽略了正确的政策。

![对比表旁打开的实验条目追踪，显示输入、输出、评分和标注控件](https://langfuse.com/images/docs/experiment-comparison-peek-view.png)

把应用失败与评估器误判区分开。好的改述可能通不过字符串检查；流畅的回答也可能包含没有依据的说法。用[人工评分](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-ui)记录评审结果和失败原因。评审需要跨团队共享时，使用[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)。

评审后如果改动了评估器，就用同一份更新后的定义，对两个版本重新评分。保留原始实验元数据，以便复现该决策。

## 与评审者共享结果

通过[组织邀请与角色](https://langfuse.com/docs/administration/rbac)让评审者获得项目访问权限。**Viewer** 可以查看结果；**Member** 可以添加评分和评论。只发送链接不会授予项目访问权限。

发送实验链接时，附上基线和候选运行的名称、各自的版本标识符、待评审的用例以及发布策略。请评审者打开 **Experiments**，选中那些运行，并选择指定的基线。把用到的评分筛选条件一并写进交接说明，以便评审者复现你的选择。

如果由 QA 团队评审回答，把相关实验条目的观测加入[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues#review-experiment-answers)。附上他们判断输出所需的来源材料和参考答案。评审者可以记录评分、说明失败原因，并提出修正后的回答，全程无需运行你的代码。

## 把决策转化为 CI 策略

显式批准一个基线，并连同数据集版本和评估器版本一起记录它的标识。不要让每个成功的候选自动替换它。有用的策略会把最低聚合评分，与针对新增失败的关键用例和未完成结果的检查结合起来。

示例参见 [CI/CD 中的实验](https://langfuse.com/docs/evaluation/experiments/experiments-ci-cd#approved-baseline)。基线的批准和门禁策略存放在你的代码仓库里；在对比 UI 中选择基线并不会配置 CI 门禁。
