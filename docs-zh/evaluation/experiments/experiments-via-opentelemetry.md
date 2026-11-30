---
title: 通过 OpenTelemetry 运行实验
description: 通过附加实验与条目属性，把 OpenTelemetry 追踪归组为 Langfuse 实验。
---

# 通过 OpenTelemetry 运行实验

给 [OpenTelemetry](https://langfuse.com/integrations/native/opentelemetry) span 附加实验元数据，让 Langfuse 把这些追踪归组为一次实验运行。

**使用 Python 或 TypeScript？** 请使用[通过 SDK 运行实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-sdk)。
Langfuse SDK 会自动设置这些属性。

数据集、实验运行、条目、追踪与评分之间的关系，参见[实验数据模型](https://langfuse.com/docs/evaluation/experiments/data-model)。

## 摄取实验 span

在 OTEL span 上设置实验与条目属性，让 Langfuse 能把它们合并为一次实验。属性列表、baggage 传播模式以及逐条目循环，参见 OpenTelemetry 集成文档：

- [使用 OpenTelemetry 摄取实验 span](https://langfuse.com/integrations/native/opentelemetry/experiments)

追踪到达后，使用 [Experiments API](https://langfuse.com/docs/api-and-data-platform/features/public-api#experiments) 列出运行并获取条目。
