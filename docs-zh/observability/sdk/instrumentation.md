---
title: 埋点
description: 使用原生集成或自定义埋点模式，在 Python 与 JavaScript/TypeScript 中捕获丰富的追踪（trace）。
category: SDKs
---

# 埋点

使用 Langfuse SDK 为应用做埋点主要有两种方式：

- 使用我们为 OpenAI、LangChain、Vercel AI SDK 等主流 LLM 与 agent 库提供的**[原生集成](https://langfuse.com/integrations)**。它们会自动创建观测与追踪，并捕获提示词、响应、用量与错误。
- 使用 Langfuse SDK 手动为应用埋点。SDK 提供 3 种创建观测的方式：
  - **[上下文管理器](#上下文管理器)**
  - **[observe 包装器](#observe-包装器)**
  - **[手动创建观测](#手动创建观测)**

所有方式可以互相组合。你可以在上下文管理器中嵌套由装饰器创建的观测，也可以把手动创建的[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)与[原生集成](https://langfuse.com/integrations)混用。

## 自定义埋点

使用以下方法通过 Langfuse SDK 为应用做埋点：

### 上下文管理器

上下文管理器让你创建一个新的 span，并在它存续期间把它设为 OTel 上下文中当前活跃的观测。在这个块内创建的所有新观测都会自动成为它的子观测。

**Python SDK**

[`start_as_current_observation()`](https://python.reference.langfuse.com/langfuse#Langfuse.start_as_current_observation) 是创建观测的主要方式，同时确保活跃的 OpenTelemetry 上下文被更新。在 `with` 块内创建的任何子观测都会自动继承父观测。

设置 `as_type` 参数，可以让观测具有不同的[类型](https://langfuse.com/docs/observability/features/observation-types)。

```python
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(
    as_type="span",
    name="user-request-pipeline",
    input={"user_query": "Tell me a joke"},
) as root_span:
    with propagate_attributes(user_id="user_123", session_id="session_abc"):
        with langfuse.start_as_current_observation(
            as_type="generation",
            name="joke-generation",
            model="gpt-4o",
        ) as generation:
            generation.update(output="Why did the span cross the road?")

    root_span.update(output={"final_joke": "..."})
```

**JS/TS SDK**

[`startActiveObservation`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.startActiveObservation.html) 接受一个回调，让新 span 在回调作用域内保持活跃，并在结束时自动结束它，即使跨越异步边界也是如此。

设置 `asType` 参数，可以让观测具有不同的[类型](https://langfuse.com/docs/observability/features/observation-types)。

```ts /startActiveObservation/
import { startActiveObservation, startObservation } from "@langfuse/tracing";

await startActiveObservation("user-request", async (span) => {
  span.update({ input: { query: "Capital of France?" } });

  const generation = startObservation(
    "llm-call",
    { model: "gpt-4", input: [{ role: "user", content: "Capital of France?" }] },
    { asType: "generation" }
  );
  generation.update({ output: { content: "Paris." } }).end();

  span.update({ output: "Answered." });
});
```

### observe 包装器

observe 装饰器是一种简便方式，可以自动捕获被包装函数的输入、输出、耗时与错误，而无需改动函数的内部逻辑。

**Python SDK**

用 [`observe()`](https://python.reference.langfuse.com/langfuse#observe) 装饰函数，即可自动捕获输入、输出、耗时与错误。

设置 `as_type` 参数，可以让观测具有不同的[类型](https://langfuse.com/docs/observability/features/observation-types)。

```python /@observe/
from langfuse import observe

@observe()
def my_data_processing_function(data, parameter):
    return {"processed_data": data, "status": "ok"}

@observe(name="llm-call", as_type="generation")
async def my_async_llm_call(prompt_text):
    return "LLM response"
```

捕获大体积的输入/输出可能带来额外开销。你可以按装饰器关闭 IO 捕获（`capture_input=False`、`capture_output=False`），或通过 `LANGFUSE_OBSERVE_DECORATOR_IO_CAPTURE_ENABLED` 环境变量关闭。

**JS/TS SDK**

用 [`observe()`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.observe.html) 包装函数，即可自动捕获输入、输出、耗时与错误。

设置 `asType` 参数，可以让观测具有不同的[类型](https://langfuse.com/docs/observability/features/observation-types)。

```ts /observe/ /updateActiveObservation/
import { observe, updateActiveObservation } from "@langfuse/tracing";

async function fetchData(source: string) {
  updateActiveObservation({ metadata: { source: "API" } });
  return { data: `some data from ${source}` };
}

const tracedFetchData = observe(fetchData, {
  name: "fetch-data",
  asType: "span",
});

const result = await tracedFetchData("API");
```

捕获大体积的输入/输出可能带来额外开销。你可以按装饰器关闭 IO 捕获（`captureInput=False`、`captureOutput=False`），或通过 `LANGFUSE_OBSERVE_DECORATOR_IO_CAPTURE_ENABLED` 环境变量关闭。

### 手动创建观测

你也可以手动创建观测。以下场景适合这样做：

- 记录自成一体、或与主执行流并行发生的工作，但它们仍应属于同一条追踪（例如由请求触发的后台任务）。
- 显式管理观测的生命周期，比如它的开始与结束由不连续的事件决定。
- 在观测绑定到某个上下文块之前，先拿到它的对象引用。

**Python SDK**

当你需要手动控制、又不想改变活跃上下文时，用 [`start_observation()`](https://python.reference.langfuse.com/langfuse#Langfuse.start_observation)。

你可以传入 `as_type` 参数，指定要创建的[观测类型](https://langfuse.com/docs/observability/features/observation-types)。

```python
from langfuse import get_client

langfuse = get_client()

span = langfuse.start_observation(name="manual-span")
span.update(input="Data for side task")
child = span.start_observation(name="child-span", as_type="generation")
child.end()
span.end()
```

如果使用 [`start_observation()`](https://python.reference.langfuse.com/langfuse#Langfuse.start_observation)，你需要
自己负责在返回的观测对象上调用 `.end()`。忘记调用会导致
Langfuse 中的观测不完整或缺失。与之对应的
`start_as_current_...` 方法配合 `with` 语句使用时，
会自动处理这一点。

**主要特征：**

- **不切换上下文**：与对应的 `start_as_current_...` 方法不同，这些方法**不会**把新观测设为 OpenTelemetry 上下文中的活跃观测。之前活跃的观测（如果有）仍是主执行流后续操作的当前上下文。
- **父子关系**：`start_observation()` 创建的观测，仍是创建那一刻上下文中活跃观测的子观测。
- **手动生命周期**：这些观测不受 `with` 块管理，因此**必须显式结束**，即调用它们的 `.end()` 方法。
- **嵌套子观测**：
  - 之后通过全局 `langfuse.start_as_current_observation()`（或类似的全局方法）创建的观测，**不会**成为这些「手动」观测的子观测，而是挂在原本活跃的观测下。
  - 要在某个「手动」观测下直接创建子观测，需要使用**该观测对象上的**方法（例如 `manual_span.start_as_current_observation(...)`）。

**嵌套更复杂的示例：**

```python
from langfuse import get_client

langfuse = get_client()

# This outer span establishes an active context.
with langfuse.start_as_current_observation(as_type="span", name="main-operation") as main_operation_span:
    # 'main_operation_span' is the current active context.

    # 1. Create a "manual" span using langfuse.start_observation().
    #    - It becomes a child of 'main_operation_span'.
    #    - Crucially, 'main_operation_span' REMAINS the active context.
    #    - 'manual_side_task' does NOT become the active context.
    manual_side_task = langfuse.start_observation(name="manual-side-task")
    manual_side_task.update(input="Data for side task")

    # 2. Start another operation that DOES become the active context.
    #    This will be a child of 'main_operation_span', NOT 'manual_side_task',
    #    because 'manual_side_task' did not alter the active context.
    with langfuse.start_as_current_observation(as_type="span", name="core-step-within-main") as core_step_span:
        # 'core_step_span' is now the active context.
        # 'manual_side_task' is still open but not active in the global context.
        core_step_span.update(input="Data for core step")
        # ... perform core step logic ...
        core_step_span.update(output="Core step finished")
    # 'core_step_span' ends. 'main_operation_span' is the active context again.

    # 3. Complete and end the manual side task.
    # This could happen at any point after its creation, even after 'core_step_span'.
    manual_side_task.update(output="Side task completed")
    manual_side_task.end() # Manual end is crucial for 'manual_side_task'

    main_operation_span.update(output="Main operation finished")
# 'main_operation_span' ends automatically here.

# Expected trace structure in Langfuse:
# - main-operation
#   |- manual-side-task
#   |- core-step-within-main
#     (Note: 'core-step-within-main' is a sibling to 'manual-side-task', both children of 'main-operation')
```

**JS/TS SDK**

[`startObservation`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_tracing.LangfuseSpan.html#startobservation) 让你完全掌控观测的创建。

你可以传入 `asType` 参数，指定要创建的[观测类型](https://langfuse.com/docs/observability/features/observation-types)。

调用这些函数时，新观测会自动挂到 OpenTelemetry 上下文中当前活跃操作的下面，成为它的子观测。但它**不会**把这个新观测设为活跃观测。这意味着你之后追踪的操作，仍会挂到**原本的**父观测上，而不是你刚创建的那个。

要手动创建嵌套观测，请使用返回对象上的方法（例如 `parentSpan.startObservation(...)`）。

```typescript /startObservation/ /end/ /asType/
import { startObservation } from "@langfuse/tracing";

// Start a root observation for a user request
const span = startObservation(
  // name
  "user-request",
  // params
  {
    input: { query: "What is the capital of France?" },
  }
);

// Create a nested observation for, e.g., a tool call
const toolCall = span.startObservation(
  // name
  "fetch-weather",
  // params
  {
    input: { city: "Paris" },
  },
  // Specify observation type in asType
  // This will type the attributes argument accordingly
  // Default is 'span'
  { asType: "tool" }
);

// Simulate work and end the tool call observation
await new Promise((resolve) => setTimeout(resolve, 100));
toolCall.update({ output: { temperature: "15°C" } }).end();

// Create a nested generation for the LLM call
const generation = span.startObservation(
  "llm-call",
  {
    model: "gpt-4",
    input: [{ role: "user", content: "What is the capital of France?" }],
  },
  { asType: "generation" }
);

generation.update({
  usageDetails: { input: 10, output: 5 },
  output: { content: "The capital of France is Paris." },
});

generation.end();

// End the root observation
span.update({ output: "Successfully answered user request." }).end();
```

如果使用 [`startObservation()`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.startObservation.html)，你需要
自己负责在返回的观测对象上调用 [`.end()`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_tracing.LangfuseSpan.html#end)。
忘记调用会导致 Langfuse 中的观测不完整或缺失。

## 观测嵌套

Langfuse SDK 的方法会自动处理观测的嵌套。

**Python SDK**

**observe 装饰器**

如果使用 [observe 包装器](#observe-包装器)，函数调用层级会被自动捕获，并反映到追踪中。

```python
from langfuse import observe

@observe
def my_data_processing_function(data, parameter):
    # ... processing logic ...
    return {"processed_data": data, "status": "ok"}


@observe
def main_function(data, parameter):
    return my_data_processing_function(data, parameter)
```

**上下文管理器**

如果使用[上下文管理器](#上下文管理器)，嵌套由 OpenTelemetry 的上下文传播自动处理。用 [`start_as_current_observation()`](https://python.reference.langfuse.com/langfuse#Langfuse.start_as_current_observation) 创建新观测时，它会成为创建那一刻上下文中活跃观测的子观测。

```python
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="outer-process") as outer_span:
    # outer_span is active

    with langfuse.start_as_current_observation(as_type="generation", name="llm-step-1") as gen1:
        # gen1 is active, child of outer_span
        gen1.update(output="LLM 1 output")

    with outer_span.start_as_current_observation(name="intermediate-step") as mid_span:
        # mid_span is active, also a child of outer_span
        # This demonstrates using the yielded span object to create children

        with mid_span.start_as_current_observation(as_type="generation", name="llm-step-2") as gen2:
            # gen2 is active, child of mid_span
            gen2.update(output="LLM 2 output")

        mid_span.update(output="Intermediate processing done")

    outer_span.update(output="Outer process finished")
```

**手动创建观测**

如果你在[手动创建观测](#手动创建观测)，可以用父 [`LangfuseSpan`](https://python.reference.langfuse.com/langfuse#LangfuseSpan) 或 [`LangfuseGeneration`](https://python.reference.langfuse.com/langfuse#LangfuseGeneration) 对象上的方法创建子观测。除非使用它们的 `_as_current_` 版本，否则这些子观测**不会**成为当前上下文（参见[上下文管理器](#上下文管理器)）。

```python
from langfuse import get_client

langfuse = get_client()

parent = langfuse.start_observation(name="manual-parent")

child_span = parent.start_observation(name="manual-child-span")
# ... work ...
child_span.end()

child_gen = parent.start_observation(name="manual-child-generation", as_type="generation")
# ... work ...
child_gen.end()

parent.end()
```

**JS/TS SDK**

嵌套通过 OpenTelemetry 的上下文传播自动完成。用 [`startActiveObservation`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.startActiveObservation.html) 创建新观测时，它会成为当时活跃观测的子观测。

```ts
import { startActiveObservation } from "@langfuse/tracing";

await startActiveObservation("outer-process", async () => {
  await startActiveObservation("llm-step-1", async (span) => {
    span.update({ output: "LLM 1 output" });
  });

  await startActiveObservation("intermediate-step", async (span) => {
    await startActiveObservation("llm-step-2", async (child) => {
      child.update({ output: "LLM 2 output" });
    });

    span.update({ output: "Intermediate processing done" });
  });
});
```

## 更新观测

随着代码执行，你可以用新信息更新观测。

**Python SDK**

- 对通过[上下文管理器](#上下文管理器)创建、或已赋值给变量的观测：调用对象上的 [`.update()`](https://python.reference.langfuse.com/langfuse#LangfuseEvent.update) 方法。
- 要更新上下文中**当前活跃**的观测（无需直接引用它）：使用 [`langfuse.update_current_span()`](https://python.reference.langfuse.com/langfuse#Langfuse.update_current_span) 或 [`langfuse.update_current_generation()`](https://python.reference.langfuse.com/langfuse#Langfuse.update_current_generation)。

```python /update_current_span/ /update/
from langfuse import get_client

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="generation", name="llm-call", model="gpt-5-mini") as gen:
    gen.update(input={"prompt": "Why is the sky blue?"})

    # ... make LLM call ...
    response_text = "Rayleigh scattering..."

    gen.update(
        output=response_text,
        usage_details={"input_tokens": 5, "output_tokens": 50},
        metadata={"confidence": 0.9}
    )

# Alternatively, update the current observation in context:
with langfuse.start_as_current_observation(as_type="span", name="data-processing"):
    # ... some processing ...
    langfuse.update_current_span(metadata={"step1_complete": True})
    # ... more processing ...
    langfuse.update_current_span(output={"result": "final_data"})
```

**JS/TS SDK**

用 [`observation.update()`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_tracing.LangfuseSpan.html#update) 更新活跃观测。

```ts /update/
import { startActiveObservation } from "@langfuse/tracing";

await startActiveObservation("user-request", async (span) => {
  span.update({
    input: { path: "/api/process" },
    output: { status: "success" },
  });
});
```

## 给观测添加属性

你可以给观测添加属性，以便更好地理解应用，并在 Langfuse 中关联观测：

- [`userId`](https://langfuse.com/docs/observability/features/users)
- [`sessionId`](https://langfuse.com/docs/observability/features/sessions)
- [`metadata`](https://langfuse.com/docs/observability/features/metadata)
- [`version`](https://langfuse.com/docs/observability/features/releases-and-versioning)
- [`tags`](https://langfuse.com/docs/observability/features/tags)
- [`environment`](https://langfuse.com/docs/observability/features/environments)（Python SDK）
- `traceName`（追踪名称）

要更新追踪的输入与输出，请参见[追踪级输入/输出](#更新追踪)。

**Python SDK**

用 [`propagate_attributes()`](https://python.reference.langfuse.com/langfuse#propagate_attributes) 给观测添加属性。
在 Python SDK 中，`environment` 是一等的 Langfuse 环境，会映射到 `langfuse.environment`，而不是追踪元数据。当环境是请求级的时候就用它，例如一个共享代理处理来自多个部署环境的请求。

```python /propagate_attributes/
from langfuse import get_client, propagate_attributes

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="user-workflow"):
    with propagate_attributes(
        user_id="user_123",
        session_id="session_abc",
        metadata={"experiment": "variant_a"},
        version="1.0",
        environment="staging",
        trace_name="user-workflow",
    ):
        with langfuse.start_as_current_observation(as_type="generation", name="llm-call"):
            pass
```

使用 `@observe()` 装饰器时：

```python /propagate_attributes/
from langfuse import observe, propagate_attributes

@observe()
def my_llm_pipeline(user_id: str, session_id: str):
    # Propagate early in the trace
    with propagate_attributes(
        user_id=user_id,
        session_id=session_id,
        metadata={"pipeline": "main"}
    ):
        # All nested @observe functions inherit these attributes
        result = call_llm()
        return result

@observe()
def call_llm():
    # This automatically has user_id, session_id, metadata from parent
    pass
```

**JS/TS SDK**

用 [`propagateAttributes()`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.propagateAttributes.html) 给观测添加属性。

```ts /propagateAttributes/
import { startActiveObservation, propagateAttributes, startObservation } from "@langfuse/tracing";

await startActiveObservation("user-workflow", async () => {
  await propagateAttributes(
    {
      userId: "user_123",
      sessionId: "session_abc",
      metadata: { experiment: "variant_a", env: "prod" },
      version: "1.0",
      traceName: "user-workflow",
    },
    async () => {
      const generation = startObservation("llm-call", { model: "gpt-4" }, { asType: "generation" });
      generation.end();
    }
  );
});
```

### 跨服务传播

要在多个服务之间做分布式追踪，用 `as_baggage` 参数（详见 [OpenTelemetry 文档](https://opentelemetry.io/docs/concepts/signals/baggage/)）通过 HTTP 头传播属性。

在 Python SDK 中，`environment` 也可以用这种方式传播。环境会以 `langfuse_environment` baggage 发送，并且在传播上下文中创建的 span 上，优先于下游服务本地的 `LANGFUSE_TRACING_ENVIRONMENT` 或客户端级环境。

**Python SDK**

```python /as_baggage=True/
from langfuse import get_client, propagate_attributes
import requests

langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="api-request"):
    with propagate_attributes(
        user_id="user_123",
        session_id="session_abc",
        environment="staging",
        as_baggage=True,
    ):
        requests.get("https://service-b.example.com/api")
```

**JS/TS SDK**

```ts /asBaggage/
import { propagateAttributes, startActiveObservation } from "@langfuse/tracing";

await startActiveObservation("api-request", async () => {
  await propagateAttributes(
    {
      userId: "user_123",
      sessionId: "session_abc",
      asBaggage: true,
    },
    async () => {
      await fetch("https://service-b.example.com/api");
    }
  );
});
```

**安全警告**：启用 baggage 传播后，属性会被添加到**所有**出站 HTTP 头。只把它用于分布式追踪所需的非敏感值。

## 更新追踪

追踪的输入/输出会镜像你在**根观测**（追踪中的第一个观测）上设置的内容。要修改追踪的输入或输出，就更新根观测。

[LLM-as-a-Judge](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge) 评估器运行在观测上。如果评估用的载荷与应用实际返回的内容不同，请有意设置你评估的观测的输入/输出。追踪级评估器已弃用，参见 [LLM-as-a-Judge 迁移指南](https://langfuse.com/faq/all/llm-as-a-judge-migration)。

**Python SDK**

```python
from langfuse import get_client, observe

langfuse = get_client()

# Using the context manager
with langfuse.start_as_current_observation(
    as_type="span",
    name="user-request",
    input={"query": "What is the capital of France?"}  # This becomes the trace input
) as root_span:

    with langfuse.start_as_current_observation(
        as_type="generation",
        name="llm-call",
        model="gpt-4o",
        input={"messages": [{"role": "user", "content": "What is the capital of France?"}]}
    ) as gen:
        response = "Paris is the capital of France."
        gen.update(output=response)
        # LLM generation input/output are separate from trace input/output

    root_span.update(output={"answer": "Paris"})  # This becomes the trace output

# Using the observe decorator
@observe()
def process_user_query(user_question: str):
    answer = call_llm(user_question)

    # Updates the current (root) observation, and therefore the trace input/output
    langfuse.update_current_span(
        input={"question": user_question},
        output={"answer": answer}
    )

    return answer
```

**JS/TS SDK**

用 [`propagateAttributes`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.propagateAttributes.html) 设置用于关联的追踪属性，并更新根观测来设置追踪的输入/输出。

```ts /propagateAttributes/ /rootSpan.update/
import { propagateAttributes, startObservation } from "@langfuse/tracing";

const userId = "user-123";
const sessionId = "session-abc";

propagateAttributes(
  {
    userId: userId,
    sessionId: sessionId,
    tags: ["authenticated-user"],
    metadata: { plan: "premium" },
  },
  () => {
    const rootSpan = startObservation("data-processing", {
      input: { query: "What is the capital of France?" }, // This becomes the trace input
    });

    const generation = rootSpan.startObservation(
      "llm-call",
      {},
      { asType: "generation" }
    );

    generation.end();

    rootSpan.update({ output: { answer: "Paris" } }); // This becomes the trace output
    rootSpan.end();
  }
);
```

## 追踪与观测 ID

Langfuse 遵循 [W3C Trace Context 标准](https://www.w3.org/TR/trace-context/)：

- 追踪 ID 是 32 个小写十六进制字符（16 字节）
- 观测 ID 是 16 个小写十六进制字符（8 字节）

你无法设置任意的观测 ID，但可以生成确定性的追踪 ID，用来与外部系统关联。

关于跨服务关联追踪的更多信息，参见[追踪 ID 与分布式追踪](https://langfuse.com/docs/observability/features/trace-ids-and-distributed-tracing)。

**Python SDK**

用 [`create_trace_id()`](https://python.reference.langfuse.com/langfuse#Langfuse.create_trace_id) 生成追踪 ID。如果提供了 `seed`，ID 就是确定性的。使用相同的 seed 会得到相同的 ID。这适合把外部 ID 与 Langfuse 追踪关联起来。

```python /create_trace_id/
from langfuse import get_client, Langfuse
langfuse = get_client()

external_request_id = "req_12345"
deterministic_trace_id = langfuse.create_trace_id(seed=external_request_id)
```

用 [`get_current_trace_id()`](https://python.reference.langfuse.com/langfuse#Langfuse.get_current_trace_id) 获取当前追踪 ID，用 [`get_current_observation_id`](https://python.reference.langfuse.com/langfuse#Langfuse.get_current_observation_id) 获取当前观测 ID。

你也可以用 `observation.trace_id` 与 `observation.id`，直接从 LangfuseSpan 或 LangfuseGeneration 对象上读取追踪 ID 与观测 ID。

```python /create_trace_id/ /get_current_trace_id/ /get_current_observation_id/
from langfuse import get_client, Langfuse
langfuse = get_client()

with langfuse.start_as_current_observation(as_type="span", name="my-op") as current_op:
    trace_id = langfuse.get_current_trace_id()
    observation_id = langfuse.get_current_observation_id()
    print(trace_id, observation_id)
```

**JS/TS SDK**

用 [`createTraceId`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.createTraceId.html) 从 seed 生成确定性的追踪 ID。

```ts /createTraceId/ /getActiveTraceId/
import { createTraceId, startObservation } from "@langfuse/tracing";

const externalId = "support-ticket-54321";

const langfuseTraceId = await createTraceId(externalId);

const rootSpan = startObservation(
  "process-ticket",
  {},
  {
    parentSpanContext: {
      traceId: langfuseTraceId,
      spanId: "0123456789abcdef",
      traceFlags: 1,
    },
  }
);
```

用 [`getActiveTraceId`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.getActiveTraceId.html) 获取活跃的追踪 ID，用 [`getActiveSpanId`](https://langfuse-js-git-main-langfuse.vercel.app/functions/_langfuse_tracing.getActiveSpanId.html) 获取当前观测 ID。

```ts /getActiveTraceId/
import { startObservation, getActiveTraceId } from "@langfuse/tracing";

await startObservation("run", async (span) => {
  const traceId = getActiveTraceId();
  console.log(`Current trace ID: ${traceId}`);
});
```

**关联到已有追踪**

与已有追踪 ID 的上游服务集成时，请提供 W3C 追踪上下文，让 Langfuse [观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)加入已有的树，而不是新建一棵。

**Python SDK**

用 `trace_context` 参数设置自定义追踪上下文信息。

```python {11-14}
from langfuse import get_client

langfuse = get_client()

existing_trace_id = "abcdef1234567890abcdef1234567890"
existing_parent_span_id = "fedcba0987654321"

with langfuse.start_as_current_observation(
    as_type="span",
    name="process-downstream-task",
    trace_context={
        "trace_id": existing_trace_id,
        "parent_span_id": existing_parent_span_id,
    },
):
    pass
```

**JS/TS SDK**

用 `parentSpanContext` 参数设置自定义追踪上下文信息。

```ts {7-11}
import { startObservation } from "@langfuse/tracing";

const span = startObservation(
  "downstream-task",
  {},
  {
    parentSpanContext: {
      traceId: "abcdef1234567890abcdef1234567890",
      spanId: "fedcba0987654321",
      traceFlags: 1,
    },
  }
);

span.end();
```

## 客户端生命周期与刷新

由于 Langfuse SDK 是[异步](https://langfuse.com/docs/observability/data-model#background-processing)的，它们会在后台缓冲[观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)。在短生命周期进程（脚本、serverless 函数、worker）中，务必对客户端调用 [`flush()`](https://python.reference.langfuse.com/langfuse#Langfuse.flush) 或 [`shutdown()`](https://python.reference.langfuse.com/langfuse#Langfuse.shutdown)，以免丢数据。

**Python SDK**

**[`flush()`](https://python.reference.langfuse.com/langfuse#Langfuse.flush)**

手动触发把所有缓冲中的观测、评分与媒体元数据发送到 Langfuse API。这在短生命周期脚本中、或在应用退出前很有用，可确保所有数据都被持久化。

```python
from langfuse import get_client

langfuse = get_client()
# ... create traces and observations ...
langfuse.flush() # Ensures all pending data is sent
```

`flush()` 方法会阻塞，直到排队的数据被相应的后台线程处理完。

**[`shutdown()`](https://python.reference.langfuse.com/langfuse#Langfuse.shutdown)**

优雅地关闭 Langfuse 客户端，包括：

1.  刷新所有缓冲数据（与 `flush()` 类似）。
2.  等待后台线程（负责数据摄取与媒体上传）完成当前任务并终止。

在应用退出前调用 `shutdown()` 至关重要，可以防止数据丢失并确保资源被干净地释放。SDK 会自动注册一个 `atexit` 钩子，在程序正常终止时调用 `shutdown()`，但在以下场景建议手动调用：

- 长时间运行的守护进程或服务在收到关闭信号时。
- `atexit` 可能不会可靠触发的应用（例如某些 serverless 环境或强制终止）。

```python
from langfuse import get_client

langfuse = get_client()
# ... application logic ...

# Before exiting:
langfuse.shutdown()
```

**JS/TS SDK**

**通用 serverless 函数**

从 OTEL SDK 的初始化文件导出 processor，以便之后调用 [`forceFlush()`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_otel.LangfuseSpanProcessor.html#forceflush)。

```ts filename="instrumentation.ts" /langfuseSpanProcessor/ /forceFlush/ /exportMode: "immediate"/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

// Export the processor to be able to flush it
export const langfuseSpanProcessor = new LangfuseSpanProcessor({
  exportMode: "immediate" // optional: configure immediate span export in serverless environments
});

const sdk = new NodeSDK({
  spanProcessors: [langfuseSpanProcessor],
});

sdk.start();
```

在 serverless 函数处理器中，于函数退出前调用 [`forceFlush()`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_otel.LangfuseSpanProcessor.html#forceflush)，作用于 [`LangfuseSpanProcessor`](https://langfuse-js-git-main-langfuse.vercel.app/classes/_langfuse_otel.LangfuseSpanProcessor.html)。

```ts filename="handler.ts" /forceFlush/
import { langfuseSpanProcessor } from "./instrumentation";

export async function handler(event, context) {
  // ... your application logic ...

  // Flush before exiting
  await langfuseSpanProcessor.forceFlush();
}
```

**Vercel Cloud Functions**

从 `instrumentation.ts` 文件导出 processor，以便之后刷新它。

```ts filename="instrumentation.ts" /langfuseSpanProcessor/ /forceFlush/ /exportMode: "immediate"/
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";

// Export the processor to be able to flush it
export const langfuseSpanProcessor = new LangfuseSpanProcessor();

const sdk = new NodeSDK({
  spanProcessors: [langfuseSpanProcessor],
});

sdk.start();
```

在 Vercel Cloud Functions 中，请使用 `after` 工具在请求完成后安排一次刷新。

```ts filename="route.ts" /after/ /forceFlush/
import { after } from "next/server";

import { langfuseSpanProcessor } from "./instrumentation.ts";

export async function POST() {
  // ... existing request logic ...

  // Schedule flush after request has completed
  after(async () => {
    await langfuseSpanProcessor.forceFlush();
  });

  // ... send response ...
}
```
