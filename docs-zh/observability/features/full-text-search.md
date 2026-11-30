---
title: 全文搜索
description: 用 Langfuse 的全文搜索，在追踪与观测的输入、输出和 metadata 中查找内容。
sidebarTitle: 全文搜索
---

# 全文搜索

全文搜索让你在追踪与观测的输入、输出和 metadata 中查找某个关键词或短语的所有出现位置。调试复杂应用时这尤其有用：你记得某段内容，却不记得它属于哪条追踪。

_[Video: 用全文搜索查找追踪](https://static.langfuse.com/docs-videos/full-text-search-launch.mp4)：追踪页面搜索栏：输入 “cracked bumper”，选择全文搜索建议的内容“cracked bumper”，以搜索输入和输出。表格收窄到匹配的行；点击其中一行，在查看面板中打开该 generation。_

## 在 UI 中搜索

用追踪表和观测表上方的搜索栏，在 `input` 与 `output` 内容中搜索。匹配到的追踪和观测会被返回，这样你能快速定位要找的那次运行，并把搜索与已有的筛选条件、时间范围选择器结合使用。

在 v4 的观测表和追踪表上，全文搜索也内嵌在[筛选搜索栏](https://langfuse.com/docs/observability/features/filter-search-bar)中，与 `level:ERROR`、`latency:>2` 这类结构化筛选条件并列。

## 性能

搜索使用 [ClickHouse 全文搜索](https://clickhouse.com/docs/engines/table-engines/mergetree-family/textindexes)。文本索引让 Langfuse 在读取完整的观测负载之前，先跳过不可能匹配查询的数据，因此即使项目很大、追踪量很高，搜索依然很快。更多内容见 [ClickHouse GA 公告](https://clickhouse.com/blog/full-text-search-ga-release)。

由于这些索引基于 token，查询匹配的是完整单词，而非单词内部的子串——`error` 匹配 `error`，但不匹配 `errors`——多词查询按连续短语匹配。

## 通过 API 搜索

[Observations API v2](https://langfuse.com/docs/api-and-data-platform/features/public-api#v2) 支持 `matches` 运算符，用于对 `input`、`output` 和字符串类型的 `metadata` 筛选条件做基于 token 的全文搜索。

在 `/api/public/v2/observations` 上构造筛选条件时，取值精确已知就用 `=`，想做基于 token 的搜索就用 `matches`：

- `matches` 对 `input` 和 `output` **不区分大小写**，所以 `refund failed` 可以匹配 `Refund Failed`。
- 对 metadata 筛选条件，`matches` **区分大小写**，作用于所选键的字符串 metadata 值。
- `contains`、`starts with`、`ends with` 这类子串运算符在 `input` 和 `output` 上会被拒绝并返回 `400`，除非同一请求还有 `=` 或 `matches` 条件作用于 `input` 或 `output`，因为单独使用它们需要做缓慢的全内容扫描。在这些字段上做 token 搜索请改用 `matches`。

针对观测输出的 `matches` 筛选示例：

```json
[
  {
    "type": "string",
    "column": "output",
    "operator": "matches",
    "value": "refund failed"
  }
]
```

精确 metadata 筛选示例：

```json
[
  {
    "type": "stringObject",
    "column": "metadata",
    "key": "environment",
    "operator": "=",
    "value": "production"
  }
]
```

把该 JSON 数组作为 URL 编码的 `filter` 查询参数，传给 `GET /api/public/v2/observations`。完整的筛选 schema 见 [Observations API v2 文档](https://langfuse.com/docs/api-and-data-platform/features/public-api#v2)与 [API 参考](https://api.reference.langfuse.com/#tag/observations/GET/api/public/v2/observations)。

## GitHub 讨论
