---
title: 评分分析
description: 分析与对比评估评分，验证可靠性、发现洞察并跟踪 LLM 应用的质量趋势。可视化评分分布，衡量不同评估方法之间的一致程度，并持续监控评分随时间的变化。
sidebarTitle: 评分分析
---

# 评分分析

评分分析（Score Analytics）提供一种轻量、零配置的方式，让你开箱即可分析评估数据。无论你是要验证不同的 LLM 评判是否产出一致的结果、检查人工标注是否与自动评估吻合，还是探索评分的分布与趋势，评分分析都能帮你对评估过程建立信心。

<iframe
  width="100%"
  className="aspect-[16/9] rounded-lg border mt-6 w-full"
  src="https://www.youtube-nocookie.com/embed/HSpayZnwHdw?rel=0"
  title="Langfuse Launch Week Day 5: Score Analytics"
  frameborder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerpolicy="strict-origin-when-cross-origin"
  allowFullScreen
></iframe>

## 为什么要用评分分析？

评分分析补充了 Langfuse 的[实验 SDK](https://langfuse.com/docs/evaluation/overview) 与[自助式仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)，提供即时、零配置的评分分析能力：

- **轻量配置**：无需任何配置，评分完成数据摄取后即可开始分析
- **快速验证**：对比不同来源的评分（例如以 GPT-4 与 Gemini 作为评判），衡量一致程度并确认可靠性
- **开箱即得的洞察**：可视化分布、跟踪趋势、发现相关性，无需自定义仪表盘配置
- **统计严谨性**：提供 Pearson 相关系数、Cohen's Kappa、F1 分数等指标，并附带解读指引

若需要自定义指标或复杂对比等高级分析，请使用[实验 SDK](https://langfuse.com/docs/evaluation/overview) 做更深入的调查。

## 快速开始

<Steps>

### 前置条件

确保你的 Langfuse 项目中已有来自任意评估方法的[评分数据](https://langfuse.com/docs/evaluation/overview)：

- [人工标注](https://langfuse.com/docs/evaluation/evaluation-methods/annotation)
- [LLM-as-a-Judge 评估](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)
- [代码评估器](https://langfuse.com/docs/evaluation/evaluation-methods/code-evaluators)
- 通过 [SDK](https://langfuse.com/docs/evaluation/evaluation-methods/scores-via-sdk) 或 [API](https://langfuse.com/docs/api) 摄取的评分

### 进入评分分析

1. **打开**你在 Langfuse 中的项目
2. **点击**导航菜单中的 `Scores`
3. **选择** `Analytics` 标签页

### 分析单个评分

1. **从第一个下拉菜单中选定一个评分**
2. **选择**要分析的对象类型（Traces、Observations、Sessions 或 Dataset Run Items）
3. **用**日期选择器**设置**时间范围（例如过去 90 天）
4. **查看**统计卡片，其中显示总数、均值/众数与标准差
5. **探索**分布图，了解评分值如何分布
6. **检查**随时间变化趋势图，跟踪时间上的模式

![单评分分析](https://langfuse.com/images/docs/score-analytics-boolean-single.png)

### 对比两个评分

1. **从第二个下拉菜单中选定第二个评分**（数据类型必须相同）
2. **查看**统计卡片中的对比指标：
   - 匹配数量（挂载在同一父对象上的评分）
   - 相关性指标（Pearson、Spearman）
   - 误差指标（数值评分的 MAE、RMSE）
   - 一致性指标（类别型/布尔型评分的 Cohen's Kappa、F1、总体一致率）
3. **检查**评分对比热力图：
   - 强对角线模式表示一致性良好
   - 反对角线模式揭示负相关
   - 散乱模式说明对齐程度低
4. **在**匹配数据与全量数据两个标签页中**对比**分布
5. **跟踪**两个评分随时间如何共同变化

![布尔评分对比](https://langfuse.com/images/docs/score-analytics-boolean-compare.png)

</Steps>

## 主要功能

### 支持多种数据类型

评分分析会根据评分数据类型自动调整可视化与指标。

[文本评分](https://langfuse.com/docs/evaluation/scores/overview#score-types) 在评分分析中不受支持，因为自由文本无法有意义地聚合或对比。

**数值评分**（如 1-10 打分这样的连续值）

- **分布**：10 个分箱的直方图，展示取值范围
- **对比**：10×10 热力图，展示相关模式
- **指标**：Pearson 相关系数、Spearman 相关系数、MAE（平均绝对误差）、RMSE（均方根误差）

**类别型评分**（如「好/差/中性」这样的离散类别）

- **分布**：柱状图，展示每个类别的数量
- **对比**：N×M 混淆矩阵，展示类别之间的对应关系
- **指标**：Cohen's Kappa、F1 分数、总体一致率

**布尔评分**（true/false 二值）

- **分布**：含 2 个类别的柱状图
- **对比**：2×2 混淆矩阵
- **指标**：Cohen's Kappa、F1 分数、总体一致率

### 匹配数据与全量数据分析

评分分析提供两种视图来理解你的数据：

**匹配数据**（默认标签页）

- 只显示同时挂载了两个所选评分的父对象（trace、观测、会话或数据集实验条目）
- 使不同评估方法之间可以做出有效对比
- 当两个评分关联到同一父对象时，即存在一处匹配
- 用这个视图衡量一致程度与相关性

**全量数据**（单个评分标签页）

- 各自独立地展示每个评分的完整分布
- 揭示评估覆盖率（有多少父对象带有每个评分）
- 帮助发现评估策略中的缺口

### 基于时间的分析

随时间变化趋势图通过以下能力帮你监控评分模式：

- **可配置的间隔**：从分钟到年（5m、30m、1h、3h、1d、7d、30d、90d、1y）
- **自动选择间隔**：根据所选时间范围智能设定默认值
- **填充空档**：缺失的时间段以零填充，保证可视化连续
- **平均值计算**：副标题显示该时间段的整体平均值

### 统计指标

评分分析提供业界标准的统计指标，并附带解读指引：

**相关性指标**（适用于数值评分）

**Pearson 相关系数**：衡量评分之间的线性关系。取值范围从 -1（完全负相关）到 1（完全正相关）。

- 0.9-1.0：非常强相关
- 0.7-0.9：强相关
- 0.5-0.7：中等相关
- 低于 0.5：弱相关

**Spearman 相关系数**：衡量单调关系（基于秩次）。对异常值的稳健性优于 Pearson。

**误差指标**（适用于数值评分）

**MAE（平均绝对误差）**：评分之间差值的绝对值的平均。越低越好。

**RMSE（均方根误差）**：差值平方的平均值的平方根。相比 MAE 更严厉地惩罚大误差。

**一致性指标**（适用于类别型/布尔型评分）

**Cohen's Kappa**：衡量经随机因素校正后的一致程度。取值范围从 -1 到 1。

- 0.81-1.0：几乎完全一致
- 0.61-0.80：高度一致
- 0.41-0.60：中等一致
- 低于 0.41：一般到轻微一致

**F1 分数**：精确率与召回率的调和平均。取值范围从 0 到 1，1 代表完美。

**总体一致率**：分类结果相吻合的简单百分比。未对随机一致做校正。

## 使用示例

### 验证 LLM 评判的可靠性

**场景**：你同时用 GPT-4 和 Gemini 评估有用性。它们的结果一致吗？

**工作流程**：

1. 将 "helpfulness_gpt4-NUMERIC-EVAL" 选为评分 1
2. 将 "helpfulness_gemini-NUMERIC-EVAL" 选为评分 2
3. 查看统计卡片：Pearson 相关系数为 0.984，并带有「非常强」徽标
4. 检查热力图：强对角线模式印证了两者对齐
5. **结果**：两个评判高度一致，你的评估是可靠的

### 人工标注与 AI 标注的一致性

**场景**：你有针对质量的人工标注和 AI 评估。你该信任 AI 吗？

**工作流程**：

1. 将 "quality-CATEGORICAL-ANNOTATION" 选为评分 1
2. 将 "quality-CATEGORICAL-EVAL" 选为评分 2
3. 查看混淆矩阵：强对角线表示一致性良好
4. 查看 Cohen's Kappa：0.85 显示「几乎完全」一致
5. **结果**：AI 评估与人工判断吻合良好

如果一致程度低，就对照带标签的示例[校准评判提示词](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)，然后再次对比评分。审核者可以通过[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)补充人工评分。

### 识别负相关

**场景**：理解应用不同行为之间的关系

**工作流程**：

1. 将 "has_tool_use-BOOLEAN-EVAL" 选为评分 1
2. 将 "has_hallucination-BOOLEAN-EVAL" 选为评分 2
3. 观察混淆矩阵：反对角线模式
4. **结果**：当你的 agent 使用工具时，产生幻觉的频率更低

### 跟踪评估覆盖率

**场景**：你的评估数据有多完整？

**工作流程**：

1. 任选一个评分
2. 在分布中对比「全量」标签页与「匹配」标签页
3. 查看总数：1,143 个单独评分 1 对比 567 对匹配
4. **结果**：发现约 50% 的父对象同时带有两个评分

### 发现质量回归

**场景**：最近一次部署后，你的模型质量下降了吗？

**工作流程**：

1. 选定一个质量或性能评分
2. 设置时间范围，覆盖部署前后两个时期
3. 查看随时间变化趋势图中有无下跌或变化
4. **结果**：快速发现质量回归并调查根本原因

## 当前限制

**Beta 功能**：评分分析目前处于 beta 阶段。请报告任何问题或反馈。

**当前约束**：

- **最多两个评分**：目前支持一次对比最多两个评分。若需多方对比，请两两进行分析。
- **仅限相同数据类型**：你只能对比相同数据类型的评分（数值对数值、类别对类别、布尔对布尔）。
- **抽样**：为优化性能，预期超过 100k 个评分的查询（针对 score1 或 score2）会自动应用随机抽样。这种抽样近似真实随机抽样，并保持数据的统计特性。抽样生效时会显示可见提示，如果你需要完整数据集，可以用时间范围或对象类型筛选来缩小分析范围。

## 技巧与最佳实践

**选择要对比的评分**

- 只有相同数据类型的评分才能对比
- 不同量表的评分可以对比，但误差指标（MAE、RMSE）会受量表差异影响
- 选择评估相近维度的评分，对比才有意义

**解读热力图**

- **对角线模式**：表示一致（两个评分给出相近的值）
- **反对角线模式**：表示负相关（一个评分的高值对应另一个评分的低值）
- **散乱模式**：表示相关性低或数据噪声大
- **单元格深浅**：颜色越深代表该分箱组合中的数据点越多

**理解匹配数据**

- 评分总是挂载在某个父对象上（trace、观测、会话或数据集实验条目）
- 当评分关联到同一父对象时，两者之间就存在匹配
- 如果匹配数量远低于各自的数量，说明存在覆盖缺口
- 有些评估方法可能是有选择性的（例如只标注边缘情况）

## 相关资源

- 在依赖 LLM-as-a-judge 的评分之前，用带标签的示例[校准你的 LLM-as-a-judge](https://langfuse.com/guides/llm-as-a-judge-calibration-skill)。
- 构建[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)，把评分趋势与其他指标一起可视化。
- 若要以编程方式查询聚合的评分数据用于外部监控，请使用 [Metrics API](https://langfuse.com/docs/metrics/features/metrics-api)。

## GitHub 讨论
