---
title: 关联到追踪
seoTitle: 把 skill 关联到 Langfuse 追踪
description: 在 generation 上上报可用的 skill，并在 Langfuse 追踪中查看 skill 加载工具。
---

# 关联到追踪

记录模型可以使用哪些 skill 版本，以及 agent 加载了哪些文件。使用你的框架的 OpenTelemetry 埋点，或者 Langfuse 的 Python、JavaScript/TypeScript SDK，然后附加下面的 skill 元数据。先为你的模型调用和工具调用[配置追踪](https://langfuse.com/docs/observability/sdk/overview)。

## 可用 skill 与已加载文件

- **可用 skill**：在 generation 上上报的名称和版本。上报你的 agent 能使用的同一批 skill；Langfuse 不会把它们暴露给模型。
- **已加载 skill**：从一次成功的、被追踪的 skill 加载工具中识别出的 skill 版本和文件。同样把可用 skill 列表附加到工具观测上，这样 Langfuse 才能解析出已加载的版本。

仅仅安装或获取 skill 并不会记录这两份列表。

## 附加可用 skill

把 `skill_name` 替换成你的 skill 名称。

**OpenTelemetry**

### 使用原始 OpenTelemetry

在活动模型调用 span 结束前设置这个属性。值必须是 JSON 字符串：

```json
{
  "langfuse.observation.skills_available": "[{\"name\":\"skill_name\",\"version\":2}]"
}
```

使用你的 agent 收到的 manifest 中的名称和版本。该属性只作用于当前 span：每个你想关联的模型 span 或 skill 加载工具 span 都要单独设置。Langfuse 也接受旧字段名 `skillName` 和 `skillVersion`。

**Python SDK**

把已埋点的模型调用和工具调用放在 `propagate_attributes` 中运行，以附加 skill 列表。

### 已安装的 skill

从你的安装目录发现 skill，并在 Langfuse 客户端上配置它们。每次运行时用 `attach_skills=True` 启用已配置的列表：

```python
from langfuse import Langfuse, discover_skills, propagate_attributes
from agent import run_agent

skills = discover_skills(dir=".agents/skills")
langfuse = Langfuse(skills={"available": skills})

try:
    with propagate_attributes(attach_skills=True):
        run_agent()
finally:
    langfuse.shutdown()
```

发现过程会读取 skill 文件夹，并依次在安装目录和工作目录中查找 `langfuse-skills.lock`。没有 lockfile 条目的文件夹没有版本。发现过程是同步的。请在 agent 创建任何 Langfuse 观测之前配置好客户端。对于长时间运行的应用，在应用退出时关闭客户端。

### 已获取的 skill

传入你为 agent 获取的每个 skill 的名称和版本：

```python
from langfuse import Langfuse, propagate_attributes
from agent import run_agent

langfuse = Langfuse()
skill = langfuse.api.skills.get("skill_name", label="production")

with propagate_attributes(
    skills_available=[{"name": skill.name, "version": skill.version}],
):
    run_agent()
```

另外单独获取 [skill 内容](https://langfuse.com/docs/skill-management/get-started#api-fetch)并把它提供给你的 agent。在这里上报 skill 只是附加追踪元数据。

**JS/TS SDK**

把已埋点的模型调用和工具调用放在 `propagateAttributes` 中运行，以附加 skill 列表。

### 已安装的 skill

在 Node.js 中，把发现的 skill 配置到 `LangfuseSpanProcessor` 上。每次运行时用 `attachSkills: true` 启用已配置的列表：

```typescript
import { NodeSDK } from "@opentelemetry/sdk-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { discoverSkills } from "@langfuse/otel/node";
import { propagateAttributes } from "@langfuse/tracing";
import { runAgent } from "./agent";

const skills = await discoverSkills({ dir: ".agents/skills" });
const sdk = new NodeSDK({
  spanProcessors: [
    new LangfuseSpanProcessor({ skills: { available: skills } }),
  ],
});
sdk.start();

try {
  await propagateAttributes({ attachSkills: true }, () => runAgent());
} finally {
  await sdk.shutdown();
}
```

发现过程会读取 skill 文件夹，并依次在安装目录和工作目录中查找 `langfuse-skills.lock`。没有 lockfile 条目的文件夹没有版本。开始运行之前先等发现完成。如果已经配置了追踪，把 skill 列表添加到现有的 Langfuse processor 中。对于长时间运行的应用，在应用退出时关闭 SDK。

### 已获取的 skill

传入你为 agent 获取的每个 skill 的名称和版本：

```typescript
import { LangfuseClient } from "@langfuse/client";
import { propagateAttributes } from "@langfuse/tracing";
import { runAgent } from "./agent";

const langfuse = new LangfuseClient();
const skill = await langfuse.api.skills.get("skill_name", {
  label: "production",
});

await propagateAttributes(
  { skillsAvailable: [{ name: skill.name, version: skill.version }] },
  () => runAgent(),
);
```

另外单独获取 [skill 内容](https://langfuse.com/docs/skill-management/get-started#api-fetch)并把它提供给你的 agent。在这里上报 skill 只是附加追踪元数据。

在 SDK 示例中，`run_agent` 或 `runAgent` 是你现有的、已埋点的 agent。传播作用域会把 skill 列表附加到活动观测和新的子 span 上。嵌套的 skill 列表会替换外层列表；`[]` 会清空它。该列表只在当前进程内有效。带上版本可以把观测关联到已保存的 Langfuse skill 版本；没有版本的 skill 仍可按名称上报。

## 为 skill 加载工具埋点

为每个文件加载工具的观测附加可用 skill 列表，并记录它的输入和输出。Langfuse 识别以下工具名称和输入：

| 工具                          | 用于识别资源的输入                                   |
| ----------------------------- | ---------------------------------------------------- |
| `loadSkill`, `skill`, `Skill` | `name` 或 `skill` 中的 skill 名称；解析根 `SKILL.md` |
| `skill_read`                  | `skillName` 和相对的 `path`                          |
| `readFile`, `Read`            | `path` 或 `file_path` 中的已安装文件路径             |

当工具执行成功、返回非空输出，且输入匹配可用列表中的某个 skill 时，Langfuse 会记录一次 skill 加载。对于 `readFile` 和 `Read`，路径必须把 skill 名称作为一个目录段包含在内，例如 `.agents/skills/skill_name/SKILL.md`。记录工具观测的方法参见 [SDK 埋点](https://langfuse.com/docs/observability/sdk/instrumentation)。

如果你的 agent 通过其他工具或输入格式加载 skill，请带上工具名称以及输入和输出的样例[提交 GitHub issue](https://github.com/langfuse/langfuse/issues)。

### 记录一次 skill 加载示例

本示例获取 `SKILL.md`，通过 `loadSkill` 工具完成，并在同一条追踪中记录一个示例 generation。它使用原始属性，而不是预览版 SDK 辅助函数。

<Details>
<Summary>JavaScript/TypeScript 示例：获取 skill 并追踪加载过程</Summary>

运行这段代码之前先[配置 JavaScript 追踪](https://langfuse.com/docs/observability/sdk/overview)。示例 generation 不会调用模型；请把它的输入和输出替换成你真实的请求和响应。

```typescript
import { trace } from "@opentelemetry/api";
import { LangfuseClient } from "@langfuse/client";
import { startActiveObservation } from "@langfuse/tracing";

const langfuse = new LangfuseClient();
const skill = await langfuse.api.skills.get("skill_name", {
  label: "production",
});
const availability = JSON.stringify([
  { name: skill.name, version: skill.version },
]);

await startActiveObservation("agent-run", async () => {
  const instructions = await startActiveObservation(
    "loadSkill",
    async (tool) => {
      trace
        .getActiveSpan()
        ?.setAttribute("langfuse.observation.skills_available", availability);
      tool.update({ input: { name: skill.name } });
      const file = skill.files.find((file) => file.path === "SKILL.md");
      if (!file) throw new Error("Skill has no SKILL.md");
      const { data } = await langfuse.api.skills.getFileContents({
        sha256Hashes: file.sha256Hash,
      });
      const loaded = data.find((item) => item.sha256Hash === file.sha256Hash);
      if (!loaded) throw new Error("Skill instructions were not returned");
      tool.update({ output: loaded.content });
      return loaded.content;
    },
    { asType: "tool" },
  );

  await startActiveObservation(
    "example-response",
    async (generation) => {
      trace
        .getActiveSpan()
        ?.setAttribute("langfuse.observation.skills_available", availability);
      generation.update({
        input: { instructions, question: "How should I complete this task?" },
        output: "Follow the skill instructions.",
      });
    },
    { asType: "generation" },
  );
});
```

退出一次性脚本之前，刷新或关闭追踪导出器。这条追踪应该包含 `loadSkill` 和 `example-response`，两者都位于 `agent-run` 下。

</Details>

## 查看追踪

选中一个 **generation**，打开 **Preview → Skills**。展开可用 skill 列表即可看到版本链接。**Requested** 和 **Not requested** 区分由该 generation 的工具调用请求的 skill；查看工具结果以确认加载成功：

![一个 generation 上报了四个可用 skill，并请求了 refund-policy v1。](https://langfuse.com/images/changelog/2026-11-03-skill-management-generation.png)

选中一次成功的 **loadSkill** 工具调用，打开 **Preview → Skills**。展开已加载 skill 列表，再展开某个 skill 的文件数量，即可看到已加载的路径：

![一个 skill 加载工具，显示 refund-policy 版本 1 及其已加载的 SKILL.md 资源。](https://langfuse.com/images/changelog/2026-11-03-skill-management-tool-load.png)

## 查看跨运行的使用情况

打开某个 skill 版本的 **Usage** 标签页，查看 **Available** 和 **Loaded** 观测数量、每个文件的加载次数以及已关联的观测。选择一个包含你运行记录的时间范围。

使用 **Any**、**Available** 或 **Loaded** 筛选观测。点击 **File usage** 下的文件，可显示加载它的调用；清除 **File** 筛选即可取消这一限制。

![refund-policy 的 Usage 标签页，显示可用与已加载数量、每个文件的加载次数以及已关联的观测。](https://langfuse.com/images/changelog/2026-11-03-skill-management-usage.png)

如果缺了 skill 或已加载文件，参见[故障排查](https://langfuse.com/faq/all/skill-management-limits-and-troubleshooting#missing-trace-skills)。
