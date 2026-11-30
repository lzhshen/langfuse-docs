---
title: 把任意表格变成图表
description: 把观测表格切换成图表，查询条件保持不变。选择图表类型、指标、聚合方式与拆分维度，再把图表添加到仪表盘。
sidebarTitle: 把任意表格变成图表
---

# 把任意表格变成图表

观测表格的工具栏里有 **Table | Chart** 切换开关。切到 **Chart**，你筛选出的行就会按同一条查询绘制成图表。切回 **Table**，你看到的又是同一批数据的列表。两种视图之间查询不会发生任何变化：相同的筛选条件、相同的时间范围、相同的数据，只是用两种方式呈现。

你当前所在的视图会存进 URL，同时存进去的还有图表的类型、指标、聚合方式与拆分维度。图表可逆、可分享：把链接发给别人，他们打开后看到的就是同一张图表，筛选条件也一样。只有你改动过默认值的设置才会出现在 URL 里，所以一张默认图表的链接依然很短。

不想看完整图表，只想找尖峰？[Pulse](https://langfuse.com/docs/observability/features/pulse) 是一条紧凑的离群值条带，位于表格上方且不取代表格，你可以点击或拖动某个尖峰，把表格收窄到那个时间窗口。

图表视图基于 [Langfuse v4](https://langfuse.com/docs/v4) 数据模型运行。在 Langfuse
Cloud 上，打开 **Langfuse v4 preview** 才能使用。在自托管
部署上，[升级到 Langfuse
v4](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4) 后即可使用。

_[Video: 把观测表格变成图表](https://static.langfuse.com/docs-videos/chart-any-table.mp4)：追踪表格。搜索 type:GENERATION，从 Table 切到 Chart，把 Metric 设为 Latency，Aggregation 设为 p95，图表类型设为 Ranked 以对比各个模型，然后点击 “Add to dashboard” 为图表选择一个仪表盘。_

## Visualize 面板

切到 **Chart** 后，**Visualize** 面板决定筛选出的行如何绘制。一张图表由四项选择组合而成，面板会给出当前选择的一行摘要，例如 “Average latency by model over time”。

### 图表类型

- **Line**、**Area** 和 **Bars** 按时间绘制一个值。
- **Ranked** 把拆分维度的各个取值以水平排名展示，从大到小。
- **Pie** 把拆分维度的各个取值展示为整体的份额。
- **Number** 为整个范围展示单一值，并忽略拆分维度。

Ranked 与 Pie 属于分类图，展示拆分维度中排名靠前的取值。

### 指标

要绘制的值：行数（**Count**）、**Latency**、**Cost** 或 **Tokens**。默认是 Count。

### 聚合方式

指标在每个序列与每个时间桶内如何归约。可选值取决于指标：

- **Count** 始终直接计数。
- **Latency** 支持 Average、Median（p50）、p95、p99、Max 和 Min。
- **Cost** 与 **Tokens** 支持 Sum、Average、p95 和 Max。

更换指标时，聚合方式会重置为该指标支持的一项。

### 拆分维度

图表按哪个维度拆分。拆分维度的每个取值都会成为独立序列，例如独立的一条线或一个扇区。可选值为 **Total (no breakdown)**、**Model**、**Name**、**Level**、**Type** 和 **Environment**。

例如，图表类型 **Line**、指标 **Latency**、聚合方式 **p95**、拆分维度 **Model**，得到的就是 “p95 latency by model over time”。把指标换成 **Count**，在完全相同的筛选行上得到 “count of events by model over time”。

时间桶根据所选时间范围自动划分。范围太短可能划分不出足够的桶来画图，这时 Langfuse 会提示你放宽范围。

## 图表无法应用的筛选条件

图表复用表格的筛选条件。其中大部分会原样生效：环境、类型、名称、级别、模型、追踪名称、用户、会话、版本、提示词名称、标签、工具名称以及实验相关字段，在图表上的作用与在表格上完全一致。

有少数筛选条件无法转成聚合时间序列。Langfuse 既不会悄悄丢掉它们，也不会隐藏图表，而是保持图表可见，并就地禁用这些筛选条件：对应的侧边栏分面变灰，对应的搜索栏 token 变灰并加删除线。把鼠标悬停在任一处，都会说明该筛选条件仍然对表格生效，只是图表用不了。你始终能看到图表，也始终清楚它反映的是你哪几个生效的筛选条件。

图表无法应用的筛选条件是：

- 作为筛选条件使用的**数值度量**（按延迟、成本或 token 数量筛选）。注意延迟、成本与 token 仍然可以作为图表指标使用，只是不能按取值筛选行。
- **评分**、**metadata** 与**评论**筛选条件。
- **全文搜索**与限定字段的文本搜索（`input:`、`output:`）。
- **存在性检查**（`has:` 与 `-has:`）。

这些反映的是图表聚合查询目前能表达的范围，而不是永久性的限制。

## 添加到仪表盘

你在表格里搭好的图表不必留在表格里。**Add to dashboard** 会把当前图表连同类型、指标、聚合方式、拆分维度以及它应用的筛选条件保存为某个[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)上的 widget。选好目标仪表盘，Langfuse 就会创建这个 widget 并带你进入该仪表盘去摆放它。保存下来的 widget 就是一个普通的仪表盘 widget，与手工搭建的没有区别，展示的数字也与图表一致。

图表的时间范围不会随 widget 保存，改由所在仪表盘提供范围。把图表添加到仪表盘需要拥有项目中编辑仪表盘的权限。

## 与筛选搜索栏的关系

[筛选搜索栏](https://langfuse.com/docs/observability/features/filter-search-bar)与图表是同一条查询的两种视图。搜索栏用来收窄行，图表则是查看剩余数据的一种方式。通过输入把数据筛到你想要的切片，切到 **Chart** 看它的趋势，如果这个视图值得保留，再用 **Add to dashboard** 保存。

## GitHub Discussions
