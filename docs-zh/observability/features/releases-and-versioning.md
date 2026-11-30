---
title: 发布与版本
description: Langfuse 让你看清 A/B 测试等实验对 LLM 成本、延迟与质量的影响，从而快速迭代 LLM 应用。
sidebarTitle: 发布与版本
---

# 发布与版本

你可以在 Langfuse 中追踪 LLM 应用的改动对指标的影响。这让你能够：

- **在生产环境做实验（A/B 测试）**，并衡量实验对成本、延迟与质量的影响。
  - _示例_：「换成新模型会有什么影响？」
- **解释指标随时间发生的变化。**
  - _示例：_「这条链的延迟为什么上升了？」

## 发布与版本

`release` 表示应用的总体版本。通常它被设为应用的*语义化版本*或 _git 提交哈希_。

`version` 参数可以加到所有观测类型上（例如 `span`、`generation`、`event` 以及[其他观测类型](https://langfuse.com/docs/observability/features/observation-types)）。借助 [Langfuse 分析](https://langfuse.com/docs/analytics)，你就能追踪新 `version` 对某个特定 `name` 对象指标的影响。

|          | 发布                      | 版本                                  |
| -------- | ------------------------- | ------------------------------------- |
| 适用范围 | 整个应用                  | 带有特定 `name` 的单个观测            |
| 典型值   | 语义化版本或 git 提交哈希 | 组件版本，例如 `1.0`                  |
| 适用时机 | 你部署了新的应用构建      | 你修改了特定的提示词、链或 generation |

```mermaid
flowchart LR

    A1[LLM application<br/>release:v2.1.23]
    A2[LLM application<br/>release:v2.1.24]

    A1 --> A2
```

```mermaid
flowchart LR

    A1[Generation<br/>name:guess-countries<br/>version:1.0]
    A2[Generation<br/>name:guess-countries<br/>version:1.1]

    A1 --> A2
```

## 在 Langfuse 中

这两个值都会出现在 Langfuse 的追踪与观测上。用它们筛选，就能隔离某次部署或某个组件的改动；在[分析](https://langfuse.com/docs/analytics)中对比它们的成本、延迟与质量；也可以用它们解释指标为何在某次改动后发生变化。

_Langfuse 界面中的 release_

![追踪表中的 release
  属性](https://langfuse.com/images/docs/release-attribute.png)

_Langfuse 界面中的 version 参数_

![单个 generation 上的 version](https://langfuse.com/images/docs/version-attribute.png)

## 设置发布

SDK 按以下顺序查找 `release`：

1. SDK 初始化
2. 环境变量
3. 在主流部署平台上自动设置发布标识

### 初始化

**Python SDK**

Python SDK 允许你在初始化客户端时设置发布：

```python
from langfuse import Langfuse

# Set the release when initializing the client
langfuse = Langfuse(release="v2.1.24")
```

**JS/TS SDK**

JS/TS SDK 会查找 `LANGFUSE_RELEASE` 环境变量。用它来配置发布，例如在你的 CI/CD 流水线中。

```bash
LANGFUSE_RELEASE = "<release_tag>" # <- github sha or other identifier
```

**环境变量**

SDK 会查找 `LANGFUSE_RELEASE` 环境变量。用它来配置发布，例如在你的 CI/CD 流水线中。

```bash
LANGFUSE_RELEASE = "<release_tag>" # <- github sha or other identifier
```

**在主流平台上自动设置**

如果没有设置其他 `release`，Langfuse SDK 会回退到一组已知的发布环境变量。

支持的平台包括：Vercel、Heroku、Netlify。完整的环境变量支持列表见 [JS/TS](https://github.com/langfuse/langfuse-js/blob/v3-stable/langfuse-core/src/release-env.ts) 和 [Python](https://github.com/langfuse/langfuse-python/blob/main/langfuse/_utils/environment.py)。

## 设置版本

**Python SDK**

**为上下文中的所有观测设置版本：**

```python /propagate_attributes(version="1.0")/
from langfuse import observe, propagate_attributes

@observe()
def process_data():
    # Propagate version to all child observations
    with propagate_attributes(version="1.0"):
        # All nested operations automatically inherit version
        result = perform_processing()

        return result
```

直接创建观测时：

```python /propagate_attributes(version="1.0")/
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="process-data") as span:
    # Propagate version to all child observations
    with propagate_attributes(version="1.0"):
        # All observations created here automatically have version="1.0"
        with span.start_as_current_observation(
            as_type="generation",
            name="guess-countries",
            model="gpt-4o"
        ) as generation:
            # This generation automatically has version="1.0"
            pass
```

**为特定观测设置版本：**

```python
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="process-data", version="1.0") as span:
    # This span has version="1.0"
    pass
```

**JS/TS SDK**

**把版本传播到上下文中的所有观测：**

```ts /propagateAttributes/
import { startActiveObservation, propagateAttributes } from "@langfuse/tracing";

await startActiveObservation("process-data", async (span) => {
  // Propagate version to all child observations
  await propagateAttributes(
    {
      version: "1.0",
    },
    async () => {
      // All observations created here automatically have version="1.0"
      const generation = startObservation(
        "guess-countries",
        { model: "gpt-4" },
        { asType: "generation" }
      );
      // This generation automatically has version="1.0"
      generation.end();
    }
  );
});
```

**为特定观测设置版本：**

```ts
import { startObservation } from "@langfuse/tracing";

const generation = startObservation(
  "guess-countries",
  { model: "gpt-4" },
  { asType: "generation" }
);
generation.update({ version: "1.0" });
generation.end();
```

**Langchain（Python）**

```python /version="1.0"/
from langfuse import propagate_attributes
from langfuse.langchain import CallbackHandler

handler = CallbackHandler()

# Propagate version to all observations created within the scope
with propagate_attributes(version="1.0"):
    chain.invoke({"input": "<user_input>"}, config={"callbacks": [handler]})
```

**Langchain（JS）**

```ts /version: "1.0"/
import { CallbackHandler } from "@langfuse/langchain";

const handler = new CallbackHandler({
  version: "1.0",
});
```

## 相关资源

- 想在生产环境中对提示词版本做 A/B 测试，见 [A/B 测试](https://langfuse.com/docs/prompt-management/features/a-b-testing)。
- 想在数据集上对应用改动做基准测试，见[数据集](https://langfuse.com/docs/evaluation/experiments/datasets)和[通过 UI 做实验](https://langfuse.com/docs/evaluation/experiments/experiments-via-ui)。
- 想按发布或版本对比成本、延迟与质量，见[指标](https://langfuse.com/docs/metrics/overview)和[自定义仪表盘](https://langfuse.com/docs/metrics/features/custom-dashboards)。
