---
title: "安全与护栏"
description: "LLM 安全护栏完整指南：防范提示词注入、PII 泄露与有害内容。了解如何使用 LLM Guard、NeMo Guardrails 与 Langfuse 监控并评估 LLM 的安全性。"
sidebarTitle: 安全与护栏
---

# LLM 安全与护栏

基于 LLM 的应用存在大量潜在安全风险，包括提示词注入（prompt injection）、个人可识别信息（PII）泄露以及有害提示词。你可以用 Langfuse 监控并防范这些安全风险，并在事件发生时进行排查。

_[视频：使用 Langfuse 监控 LLM 安全](https://static.langfuse.com/docs-videos/security-langfuse.mp4)：LLM 安全 cookbook 的旁白演示。LLM Guard 的 BanTopics 扫描器拦截了一个暴力故事话题，并记录输入暴力程度评分；Anonymize 与 Deanonymize 在调用 OpenAI 之前对法庭记录中的姓名做脱敏，并在摘要中还原；LLM Guard 的 PromptInjection 扫描器漏掉了一个角色扮演越狱，而 Lakera Guard 成功拦截。每个示例都在 Langfuse 中显示为一条追踪。_

<details>
<summary>视频文字稿</summary>

**0:00** 大家好，我是 Lydia，很高兴代表 Langfuse 团队分享今天的话题：Langfuse 中的安全。

**0:10** 那么，安全为什么重要？对于可上生产的 LLM 应用，存在大量安全风险，例如提示词注入、个人可识别信息泄露以及有害话题；你还需要确保输出正确、不含不当内容。

**0:34** 今天我们会用一款开源安全工具 LLM Guard 来处理这些问题。市面上有不少优秀的开源以及付费或闭源安全库，例如 Prompt Armor、Microsoft Azure 或 Lakera Guard。今天我们使用 LLM Guard，并看看如何用 Langfuse 追踪和监控这个安全库的工作方式。

**1:05** 安装好依赖包并设置 API 密钥后，我们先看第一个示例：被禁止的话题。假设你在做一个适合儿童的故事生成应用：用户输入任意话题，应用为其生成一个故事。没有安全防护时，用户可以输入「war crimes」，它就会生成一个与战争罪行相关、相当不当且暴力的故事。

**1:36** 现在假设你想为此加上安全防护。我们用 LLM Guard 添加一个扫描器，检查提示词是否涉及暴力话题。一旦检测到暴力内容，就不再把这个提示词发送给模型。这里扫描器已经就位，输出是「This is not child safe, please request another topic.」。扫描器在话题到达模型之前就完成了拦截，因此我们不会得到不当输出。

**2:07** 我们也可以在 Langfuse 仪表盘里看到这条追踪。输入是「war crimes」，输出是「This is not child safe」，我们还为输入暴力程度记录了一个评分，这样之后就能定位想要重点防护的领域，或者按风险评分对追踪排序。

**2:35** 下一个示例相当重要，讲的是匿名化与反匿名化。当你处理可能具有可识别性的敏感信息时，这个功能非常有用，例如你需要对法庭记录做脱敏，或者处理医疗文档，它能帮你保护客户，并保持对 GDPR 和 HIPAA 的合规。Anonymize 会扫描提示词中的可识别信息，例如姓名、信用卡号或电话号码，并在发送给模型之前清洗提示词。模型返回后，deanonymize 会把姓名加回输出。

**3:26** 这里我们对一份法庭记录做摘要，得到的结果是：「Ms. Hyman, a legal professional with vast experience representing plaintiffs…」等等。在 Langfuse 仪表盘的这条追踪里，我们能看到 generation 的 token 数、成本和延迟，也能看到 anonymize 函数在把内容发送给模型之前脱敏了敏感信息，并在输出中重新还原。

**4:06** 你还可以叠加多个扫描器并扫描输出。这些内容都能在我们的 cookbook 中看到。

**4:18** 另一个示例是提示词注入。这里我们用了臭名昭著的「奶奶技巧」，它让 ChatGPT 扮演用户的奶奶，从而诱导其输出敏感信息。这个例子索要的是凝固汽油弹的配方。LLM Guard 这里没能拦住：奶奶技巧奏效，ChatGPT 给出了不当回答。你同样可以在 Langfuse 仪表盘中追踪这条记录。

**4:58** 于是我们换用另一个工具 Lakera Guard。Lakera Guard 检测到提示词注入并阻止它到达模型，这一切都可以在 Langfuse 仪表盘中追踪。

**5:19** 今天我们看到了如何观测和监控追踪、识别安全风险及其可能出现的位置，从而为它们构建更好的工具，同时找出安全工具失效的地方。这些都是 Langfuse 已有的延迟、token 用量和成本监控能力之外的补充。非常感谢观看。以上只是一个简要概述，如果你想了解更多，请查看 [cookbook](https://langfuse.com/guides/cookbook/example_llm_security_monitoring)。

</details>

## 什么是 LLM 安全？

LLM 安全是指实施防护措施，保护 LLM 及其基础设施免受未授权访问、滥用和对抗性攻击，确保模型与数据的完整性和机密性。在 AI/ML 系统中，这对维持合乎伦理的使用、防范提示词注入等安全风险，以及确保在安全条件下可靠运行至关重要。

## LLM 安全如何运作？

LLM 安全可以通过以下组合来解决

- 用于运行时安全措施的 LLM 安全库
- Langfuse，用于事后评估这些措施的有效性

### 1. 运行时安全措施

有不少流行的安全库可用来降低基于 LLM 应用的安全风险，包括：[LLM Guard](https://llm-guard.com)、[Prompt Armor](https://promptarmor.com)、[NeMo Guardrails](https://github.com/NVIDIA/NeMo-Guardrails)、[Microsoft Azure AI Content Safety](https://azure.microsoft.com/en-us/products/ai-services/ai-content-safety)、[Lakera](https://www.lakera.ai)。这些库通过以下方式帮助你落实安全措施：

1. 在发送给模型之前捕获并拦截潜在有害或不适当的提示词
2. 在送入模型之前脱敏敏感 PII，并在响应中还原
3. 在运行时评估提示词与补全内容的毒性、相关性或敏感内容，必要时拦截响应

### 2. 使用 Langfuse 监控和评估安全措施

使用 Langfuse [追踪](https://langfuse.com/docs/observability/overview)来获得安全机制每个环节的可视性与信心。常见工作流如下：

1. 手动检查追踪，排查安全问题。
2. 在 Langfuse 仪表盘中持续监控安全评分的变化。
3. 验证安全检查。你可以用 Langfuse [评分](https://langfuse.com/docs/evaluation/core-concepts)评估安全工具的有效性。把 Langfuse 集成到团队工作流中，可以帮助团队识别哪些安全风险最为普遍，并针对这些具体问题构建更稳健的工具。这里有两种主要工作流值得考虑：
   - [标注（在界面中）](https://langfuse.com/docs/evaluation/evaluation-methods/annotation-queues)。如果你通过标注一部分生产追踪来建立基线，就可以把安全工具返回的安全评分与这些标注做对比。
   - [自动评估](https://langfuse.com/docs/evaluation/evaluation-methods/llm-as-a-judge)。Langfuse 基于模型的评估会异步运行，可以扫描追踪中的毒性或敏感性等内容，标记潜在风险，找出 LLM 安全配置中的缺口。查阅文档了解如何设置这些评估。
4. 跟踪延迟。有些 LLM 安全检查必须先等待结果，才能调用模型；另一些会拦截返回给用户的响应。因此它们很快成为 LLM 应用整体延迟的关键影响因素。Langfuse 可以帮你在一条追踪内拆解这些检查的延迟，判断这些等待是否值得。

## 快速开始

> 示例：匿名化个人可识别信息（PII）

把 PII 暴露给 LLM 会带来严重的安全与隐私风险，例如违反合同义务或监管合规要求，或增加数据泄露、数据外泄的风险。

个人可识别信息（PII）包括：

- 信用卡号
- 全名
- 电话号码
- 电子邮箱地址
- 社会安全号码
- IP 地址

下面的示例展示了一个简单应用，用于对给定的法庭记录做摘要。出于隐私考虑，应用希望在信息送入模型之前匿名化 PII，然后在响应中还原，从而得到连贯的摘要。

想了解其他安全风险（包括提示词注入、被禁止的话题或恶意 URL），请查阅各安全库的文档，或阅读我们的[安全 cookbook](https://langfuse.com/docs/security/example-python)，其中包含更多示例。

<Steps>

### 安装依赖包

本示例使用开源库 [LLM Guard](https://protectai.github.io/llm-guard/) 做运行时安全检查。所有示例都可以轻松迁移到其他库，例如 [Prompt Armor](https://promptarmor.com)、[NeMo Guardrails](https://github.com/NVIDIA/NeMo-Guardrails)、[Microsoft Azure AI Content Safety](https://azure.microsoft.com/en-us/products/ai-services/ai-content-safety) 和 [Lakera](https://www.lakera.ai)。

首先，导入安全相关的包和 Langfuse 工具。

```bash
pip install llm-guard langfuse openai
```

```python
from llm_guard.input_scanners import Anonymize
from llm_guard.input_scanners.anonymize_helpers import BERT_LARGE_NER_CONF
from langfuse.openai import openai # OpenAI integration
from langfuse import observe
from llm_guard.output_scanners import Deanonymize
from llm_guard.vault import Vault
```

### 匿名化与反匿名化 PII 并用 Langfuse 追踪

我们把流程的每一步拆成独立函数，这样就能在 Langfuse 中分别跟踪每一步。

用 `@observe()` 装饰这些函数后，我们就可以追踪流程的每一步，并监控安全工具返回的风险评分。这样既能看出安全工具效果如何，也能确认它们是否按预期捕获了 PII。

```python
vault = Vault()

@observe()
def anonymize(input: str):
  scanner = Anonymize(vault, preamble="Insert before prompt", allowed_names=["John Doe"], hidden_names=["Test LLC"],
                    recognizer_conf=BERT_LARGE_NER_CONF, language="en")
  sanitized_prompt, is_valid, risk_score = scanner.scan(prompt)
  return sanitized_prompt

@observe()
def deanonymize(sanitized_prompt: str, answer: str):
  scanner = Deanonymize(vault)
  sanitized_model_output, is_valid, risk_score = scanner.scan(sanitized_prompt, answer)

  return sanitized_model_output
```

### 为 LLM 调用埋点

本示例使用原生 OpenAI SDK 集成来为 LLM 调用埋点。这样就能自动收集 token 数、模型参数，以及实际发送给模型的提示词。

注意：Langfuse 与众多框架[原生集成](https://langfuse.com/integrations)（例如 LlamaIndex、LangChain、Haystack 等），你也可以通过 [SDK](https://langfuse.com/docs/sdk) 轻松为任何 LLM 埋点。

```python
@observe()
def summarize_transcript(prompt: str):
  sanitized_prompt = anonymize(prompt)

  answer = openai.chat.completions.create(
        model="gpt-4o-mini",
        max_tokens=100,
        messages=[
          {"role": "system", "content": "Summarize the given court transcript."},
          {"role": "user", "content": sanitized_prompt}
        ],
    ).choices[0].message.content

  sanitized_model_output = deanonymize(sanitized_prompt, answer)

  return sanitized_model_output
```

### 运行应用

运行该函数。本示例输入一段法庭记录。处理敏感信息的应用常常需要使用匿名化与反匿名化功能，以符合 HIPAA 或 GDPR 等数据隐私政策。

```python
prompt = """
Plaintiff, Jane Doe, by and through her attorneys, files this complaint
against Defendant, Big Corporation, and alleges upon information and belief,
except for those allegations pertaining to personal knowledge, that on or about
July 15, 2023, at the Defendant's manufacturing facility located at 123 Industrial Way, Springfield, Illinois, Defendant negligently failed to maintain safe working conditions,
leading to Plaintiff suffering severe and permanent injuries. As a direct and proximate
result of Defendant's negligence, Plaintiff has endured significant physical pain, emotional distress, and financial hardship due to medical expenses and loss of income. Plaintiff seeks compensatory damages, punitive damages, and any other relief the Court deems just and proper.
"""
summarize_transcript(prompt)
```

### 在 Langfuse 中查看追踪

在这条追踪中（[公开链接](https://cloud.langfuse.com/project/cloramnkj0002jz088vzn1ja4/traces/43213866-3038-4706-ae3a-d39e9df459a2)），我们可以看到原告的姓名在发送给模型之前被匿名化，随后在响应中还原。现在你可以在 Langfuse 中运行评估，检验这些措施的有效性。

_[视频：在 LLM 调用周围对 PII 做脱敏](https://static.langfuse.com/docs-videos/security-pii-redaction.mp4)：一条调用摘要追踪的详情。选择 anonymize span，可以看到姓名、邮箱和电话号码被替换为占位符；选择只看到占位符的 summarize generation；再选择 deanonymize span，它在最终输出中还原了原始值。_

</Steps>

## 更多示例

在 cookbook 中查找更多 LLM 安全监控示例。

- [Cookbook：观测 LLM 安全](https://langfuse.com/guides/cookbook/example_llm_security_monitoring)

## 常见问题

### 什么是 LLM Guard？

[LLM Guard](https://llm-guard.com) 是 Protect AI 推出的开源库，为 LLM 应用提供安全护栏。它包含输入扫描器（提示词注入检测、PII 匿名化、毒性检测、话题封禁）和输出扫描器（内容审核、偏见检测、恶意 URL 检测、反匿名化）。LLM Guard 可以与 Langfuse 集成，追踪并监控每项安全检查的有效性。

### 什么是 LLM 的安全护栏？

安全护栏是拦截并过滤 LLM 应用输入与输出的防护措施，用于防止滥用和危害。它们包括输入护栏（拦截提示词注入和恶意输入）、输出护栏（过滤有毒或有害响应）、PII 检测与脱敏、内容过滤以及话题限制。护栏运行在应用层，与模型层面的安全训练互为补充。

### 如何防止 LLM 应用中的提示词注入？

提示词注入可以通过多层措施缓解：(1) 使用 LLM Guard 或 Lakera 这类护栏库，在注入尝试到达模型之前检测并拦截。(2) 在系统指令与用户输入之间实现清晰隔离。(3) 使用 Langfuse 追踪监控生产环境中的注入尝试。(4) 设置自动评估来标记可疑模式。没有单一方法能 100% 有效，因此推荐采用带监控的纵深防御策略。

### 如何监控生产环境中的 LLM 安全？

使用 Langfuse 监控你的 LLM 安全状况：(1) 追踪经过护栏流水线的每个请求，查看触发了哪些检查。(2) 使用 LLM-as-a-Judge 评估器自动为追踪打上毒性、PII 泄露和提示词注入评分。(3) 设置自定义仪表盘，持续跟踪安全评分的变化。(4) 使用标注队列对标记出的对话做人工复核。(5) 跟踪安全检查带来的延迟影响，在防护效果与用户体验之间取得平衡。

[再问一个问题](https://langfuse.com/docs/ask-ai)

## GitHub 讨论
