---
title: 筛选搜索栏
description: 输入一行文本即可筛选和搜索追踪与观测——字段、运算符、通配符、别名与全文搜索都集中在一个带自动补全的查询栏里。
sidebarTitle: 筛选搜索栏
---

# 筛选搜索栏

筛选搜索栏让你输入一行文本就能筛选和搜索观测表与追踪表，不必在侧边栏里拼装筛选条件。它把你的查询解析成与侧边栏完全相同的筛选条件，在你输入时自动补全字段与取值，并把完整查询序列化进 URL，这样你就能把同一个精确视图通过链接分享给别人。

_[Video: 用搜索栏筛选](https://static.langfuse.com/docs-videos/2026-06-19-filter-search-bar.mp4)：追踪页面，表格上方的搜索栏。输入 “level:” 并从观测到的值里选择 WARNING，从建议中添加取值为 refund-request 的 “metadata.scenario”，然后针对 output 做一次 “Happy to help” 的全文搜索。每个筛选条件都显示为一个标签并收窄表格；清空搜索栏即可恢复未筛选的表格。_

```
level:ERROR type:TOOL environment:production latency:>2 name:*checkout*
```

筛选搜索栏基于 [Langfuse v4](https://langfuse.com/docs/v4) 数据模型运行。在
Langfuse Cloud 上，打开 **Langfuse v4 preview** 才能使用。在自托管
部署上，[升级到 Langfuse
v4](https://langfuse.com/self-hosting/upgrade/upgrade-guides/upgrade-v3-to-v4) 后即可使用。

搜索栏与现有的筛选侧边栏、时间范围选择器并列运行。由于搜索栏和侧边栏是同一份筛选状态的两个编辑器，你输入的任何内容都会显示为侧边栏筛选条件，反之亦然。输入字段名，自动补全会建议运算符与观测到的取值；按 Enter 生效。

把表格收窄到你想要的行之后，你可以不离开页面就[把同一条查询画成图表](https://langfuse.com/docs/observability/features/events-table-charts)，表格上方的 [Pulse](https://langfuse.com/docs/observability/features/pulse) 条带还会把同一条筛选后的查询按时间绘制为离群值。

## 查询语法

一条查询是一组 `field:value` 筛选条件，彼此之间为隐式 AND。

### 字段与值

`level:ERROR`、`environment:production`、`user:alice`。输入字段名，搜索栏就会建议它对该字段已观测到的取值，你不必记住这些值。

### 运算符

`latency:>2`、`cost:>=0.01`、`startTime:>2026-06-01`——`>`、`>=`、`<` 和 `<=` 适用于数值与日期时间字段。

### 通配符与精确匹配

在文本字段上，用 `*` 作为通配符：

- `name:*checkout*`——包含
- `name:checkout*`——以之开头
- `name:*checkout`——以之结尾
- `name:checkout`——裸词，默认按包含匹配
- `name:=checkout`——精确匹配

### 取反

在筛选条件前加 `-` 表示排除：`-environment:production`。

### 任一匹配与全部匹配

- `level:(ERROR OR WARNING)`——匹配同一字段的两个取值之一
- `tags:(billing AND urgent)`——匹配全部取值（数组字段）

### metadata 与评分

嵌套字段使用点路径：

- `metadata.region:eu`
- `metadata.latency_ms:>200`——在观测表中，`>`、`>=`、`<` 和 `<=` 会把 metadata 的值当作数字比较；无法解析为数字的值不会匹配
- `scores.accuracy:>0.8`
- `scores.is_hallucination:false`
- `scores.helpfulness:positive`

`scores.*` 按名称匹配评分，与评分所属层级无关，因此一个命名空间就覆盖了观测级、追踪级、会话级与实验级的评分。评分筛选条件支持数值、类别与布尔值。

前缀之后含空格或特殊字符的键要用引号包起来：`scores."Answer Relevance":>=0.9`、`metadata."my key":eu`。

### 空值检查

`has:endTime` 匹配该字段已设置的行；`-has:endTime` 匹配该字段为 null 的行。

### 全文搜索

裸词或短语会在 id、名称、input 与 output 中搜索：

```
refund failed
```

用 `input:` 或 `output:` 把它限定到单个载荷（例如 `output:"refund failed"`）。匹配不区分大小写且按词进行：词项匹配完整单词——`error` 匹配 `error` 但不匹配 `errors`——多词词项按连续短语匹配。搜索栏使用的全文搜索与 [全文搜索](https://langfuse.com/docs/observability/features/full-text-search) 中介绍的 v4 ClickHouse 全文搜索相同。

## 字段别名

大多数字段都接受短别名，让你少打几个字。规范字段名也始终可用。

| 别名         | 字段          |
| ------------ | ------------- |
| `env`        | 环境          |
| `user`       | 用户 ID       |
| `session`    | 会话 ID       |
| `model`      | 模型名称      |
| `prompt`     | 提示词名称    |
| `cost`       | 总成本        |
| `tokens`     | 总 token 数   |
| `tags`       | 追踪标签      |
| `status`     | 状态消息      |
| `ttft`       | 首 token 时间 |
| `tps`        | 每秒 token 数 |
| `dataset`    | 实验数据集    |
| `experiment` | 实验名称      |

## Ask AI

如果你还不了解某个项目的字段名，点击 **Ask AI**，用自然语言描述你想要的筛选条件，搜索栏就会替你把它构建成可编辑的筛选标签。

Ask AI 处于 beta 阶段且**默认关闭**，需由组织所有者或管理员
[启用](https://langfuse.com/security/ai-features)。在自托管部署上，它使用与
[Halo](https://langfuse.com/docs/api-and-data-platform/features/halo) 相同的实例级 Langfuse AI 模型，见[自托管 Halo
配置](https://langfuse.com/self-hosting/configuration/halo)。

Ask AI 是**项目感知**的：请求会携带一份客户端侧的紧凑快照，包含表格中已加载的列、取值与 metadata 键，因此自然语言会映射到你项目的真实 schema，而不是泛泛的猜测。例如「membership-support 队列中的企业客户」会解析成你的追踪实际使用的 `metadata.*` 键。

- 它是搜索栏旁边的按钮，始终可用。
- 搜索栏为空时，它从零构建查询；已有筛选条件时，它按你的要求**改进**这些条件（增加、修改或删除）。
- 它只能产出[语法](#查询语法)支持的筛选条件，它凭空编造的列会在查询生效前被丢弃。
- 结果通过与侧边栏相同的路径生效，因此不会丢失信息，你可以用浏览器的后退按钮撤销。

## 分享与保存查询

完整查询会序列化进 URL，所以把链接发给别人就能复现同一个精确的筛选视图。由于搜索栏编译出的筛选表示与侧边栏相同，你已有的已保存视图会继续原样工作。

## 保留 token

少数类运算符 token 尚不支持，会被标记出来而不是当作普通文本处理：`!`，以及小写单词 `and`、`or` 和 `not`。用 `-field:value` 排除，用 `field:(A OR B)` 匹配同一字段的多个取值。要把保留字当作字面文本搜索，请给它加引号（`"or"`）。

## 不完整的筛选条件

只有字段名没有值，例如单独写 `type`、`level` 或 `env`，还不算完整的表达式。搜索栏会把它标记为无效，在你补全（例如 `type:TOOL`）之前不会把它应用到查询上。要改为把这类词当作字面文本搜索，请给它加引号（`"type"`）。

## 分面计数

筛选侧边栏会在每个分面取值旁显示计数。这些计数是针对你已经激活的筛选条件计算的，而不只是所选时间范围，因此计数与表格实际返回的结果一致。收窄到 `environment:production` 后，Level 分面会在 production 范围内重新计数，所以从它里面选出的值绝不会查出零结果。

## GitHub 讨论
