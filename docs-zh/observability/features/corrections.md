---
title: 修正
description: 在追踪与观测中直接记录 LLM 输出的改进版本，用来构建更好的数据集并推动持续改进。
sidebarTitle: 修正
---

# 修正后的输出

有了修正，你就可以在追踪与观测视图中直接记录 LLM 输出的改进版本。领域专家可以写下模型原本应该生成的内容，为微调数据集和持续改进打下基础。

  ![带 diff 视图的修正后输出](https://langfuse.com/images/docs/corrections-diff-view.png)

## 为什么要用修正？

- **领域专家反馈**：领域专家依据自己的专业知识，给出模型本应输出的内容
- **微调数据集**：把修正后的输出连同原始输入一起导出，从生产环境的追踪中构建高质量训练数据
- **质量基准**：对比生产追踪中实际输出与预期输出，找出系统性问题
- **人在回路的工作流**：在评审过程中记录修正，这在[标注队列](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)中尤其有用

## 工作原理

通过 UI 或 API 为任意追踪或观测添加修正输出。修正会与原始输出并排显示，并附上展示改动内容的 diff 视图。每条追踪或观测只能有一个修正输出。

## 添加修正

**Langfuse UI**

### 通过 UI 添加

打开任意追踪或观测的详情页：

1. 找到原始输出下方的 **"Corrected Output"** 字段
2. 点击添加或编辑修正
3. 输入改进后的输出
4. 在 **JSON 校验模式**与**纯文本模式**之间切换，以匹配你的数据格式
5. 查看 **diff**，对比原始输出与修正后的输出

_[视频：修正输出](https://static.langfuse.com/docs-videos/corrections.mp4)：一条客服回复的追踪视图，该回复用了客户的旧地址。点击 Output 旁边的铅笔图标打开 Corrected Output，其中已预填原始内容。把「your original address」替换为新地址；修正会随输入自动保存。点击 diff 按钮对比原始输出与修正后的输出。_

编辑器会在你输入时自动保存，并在 JSON 模式下实时给出校验反馈。

**API/SDK**

### 通过 API/SDK 添加

修正以评分的形式创建，`dataType: "CORRECTION"`，`name: "output"`。

**Python**

```python
from langfuse import Langfuse

langfuse = Langfuse()

# Add correction to a trace
langfuse.create_score(
    trace_id="trace-123",
    name="output",
    value="The corrected output text here",
    data_type="CORRECTION"
)

# Add correction to an observation
langfuse.create_score(
    trace_id="trace-123",
    observation_id="obs-456",
    name="output",
    value="The corrected output text here",
    data_type="CORRECTION"
)
```

**TypeScript**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// Add correction to a trace
langfuse.score.create({
  traceId: "trace-123",
  name: "output",
  value: "The corrected output text here",
  dataType: "CORRECTION"
});

// Add correction to an observation
langfuse.score.create({
  traceId: "trace-123",
  observationId: "obs-456",
  name: "output",
  value: "The corrected output text here",
  dataType: "CORRECTION"
});
```

**HTTP**

```bash
curl -X POST https://cloud.langfuse.com/api/public/scores \
  -H "Content-Type: application/json" \
  -H "Authorization: Basic <base64_encoded_credentials>" \
  -d '[
    {
      "traceId": "trace-123",
      "observationId": "obs-456",
      "name": "output",
      "value": "The corrected output text here",
      "dataType": "CORRECTION"
    }
  ]'
```

## 获取修正

修正以评分的形式存储，可以用程序获取，用来构建数据集或分析模型表现。用 `dataType=CORRECTION` 筛选 [Scores API](https://langfuse.com/docs/api-and-data-platform/features/public-api#v3)。修正后的输出位于 `value` 字段。

**Python**

```python
from langfuse import get_client

langfuse = get_client()

# Python SDK v4: langfuse.api.scores_v3.get_many_v3(...)
corrections = langfuse.api.scores.get_many(
    data_type="CORRECTION",
    fields="subject,details",
)
```

**TypeScript**

```typescript
import { LangfuseClient } from "@langfuse/client";

const langfuse = new LangfuseClient();

// JS/TS SDK v5: langfuse.api.scoresV3.getManyV3(...)
const corrections = await langfuse.api.scores.getMany({
  dataType: "CORRECTION",
  fields: "subject,details",
});
```

**HTTP**

```bash
curl -X GET "https://cloud.langfuse.com/api/public/v3/scores?dataType=CORRECTION&fields=subject,details" \
  -H "Authorization: Basic <base64_encoded_credentials>"
```
