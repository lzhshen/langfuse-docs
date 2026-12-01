---
title: AI 工程资源库
description: 一组资源、博客文章与演讲，帮助你进一步了解 AI 工程与 LLM 应用开发
---

# AI 工程资源库

> AI 工程发展很快。经常有人问我们推荐哪些资源来深入学习。这是一份不完全清单，列出我们认为有用或有趣的内容。

## 提示词

- **Learn Prompting**，[文档页面](https://learnprompting.org/docs)
- **The Prompt Report: A Systematic Survey of Prompting Techniques**，[arXiv 论文](https://arxiv.org/pdf/2406.06608)，[推文总结](https://x.com/learnprompting/status/1800931910404784380)
- **How to prompt o1**（o1 不是聊天模型，而这正是关键），[博客文章](https://www.latent.space/p/o1-skill-issue)，_by Ben Hylak_
- **Effective Context Engineering for AI Agents**，[博客文章](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)，_by Anthropic_
- **The new rules of context engineering for Claude 5 models**，[X 上的帖子](https://x.com/trq212/status/2080710971228918066)，_by Thariq Shihipar_

## Agent

- **Building Effective Agents**，[博客文章](https://www.anthropic.com/research/building-effective-agents)，_by Anthropic_
- **Hugging Face Agents Course**，[课程](https://huggingface.co/agents-course)，_by Hugging Face_
- **How We Built Ellipsis**（or: Lessons from 27 months building LLM coding agents），[博客文章](https://www.ellipsis.dev/blog/how-we-built-ellipsis)，_by Nick Bradford_
- **Don’t Build Multi-Agents**，[博客文章](https://cognition.ai/blog/dont-build-multi-agents#principles-of-context-engineering)，_by Walden Yan_
- **We Built a Multi-Agent Research System**，[博客文章](https://www.anthropic.com/engineering/built-multi-agent-research-system)，_by Anthropic_

## LLMOps

- **What We Learned from a Year of Building with LLMs**，_by Eugene Yan, Bryan Bischof, Charles Frye, Hamel Husain, Jason Liu and Shreya Shankar_，[第 1 部分](https://www.oreilly.com/radar/what-we-learned-from-a-year-of-building-with-llms-part-i/)，[第 2 部分](https://www.oreilly.com/radar/what-we-learned-from-a-year-of-building-with-llms-part-ii/)，[第 3 部分](https://www.oreilly.com/radar/what-we-learned-from-a-year-of-building-with-llms-part-iii-strategy/)
- **Traceability and Observability in Multi-Step LLM Systems**，[网络研讨会](https://langfuse.com/resources/engineering/webinar-observability-llm-systems) _by Marc Klingen_
- **Data Flywheels for LLM Applications**，[博客文章](https://www.sh-reya.com/blog/ai-engineering-flywheel/)，_by Shreya Shankar_
- **Latency optimization**，[示例教程](https://platform.openai.com/docs/guides/latency-optimization)，_by OpenAI_
- **The OSS LLMOps Stack**，[页面](https://oss-llmops-stack.com) _by LiteLLM and Langfuse_

## 评估

- **Evaluating the Effectiveness of LLM-Evaluators (aka LLM-as-Judge)**，[博客文章](https://eugeneyan.com/writing/llm-evaluators/)，_by Eugene Yan_
- **AI Agent Observability & Evaluation**，[课程](https://huggingface.co/learn/agents-course/bonus-unit2/introduction)，_by Hugging Face_
- **Frequently Asked Questions (And Answers) About AI Evals**，[博客文章](https://hamel.dev/blog/posts/evals-faq/)，_by Hamel Husain_
- **Your AI Product Needs Evals**，[博客文章](https://hamel.dev/blog/posts/evals/)，_by Hamel Husain_
- **Creating an LLM-as-a-Judge That Drives Business Results**，[博客文章](https://hamel.dev/blog/posts/llm-judge/)，_by Hamel Husain_

## 语音 AI

- **Voice AI & Voice Agents - An Illustrated Primer**，[书籍](https://voiceaiandvoiceagents.com)，_by Kwindla Hultman Kramer_
- **Evaluating Voice AI Agents**，[博客文章](https://langfuse.com/blog/2025-01-22-evaluating-voice-ai-agents) 与 [视频](https://www.youtube.com/watch?v=hPrPqry1yQQ)，_by Marc Klingen and Brooke Hopkins_
- **Voice AI Evals**，[代码仓库](https://github.com/kwindla/evals-course-voice) 与 [推文](https://x.com/kwindla/status/1932917668040094028)，_by Kwindla Hultman Kramer_

## LLM 入门

> 面向初学者的非技术资源

- **Intro to Large Language Models** [演讲](https://www.youtube.com/watch?v=zjkBMFhNj_g) _by Andrej Karpathy_
- **How I use LLMs** [演讲](https://www.youtube.com/watch?v=EWvNQjAaOHw) _by Andrej Karpathy_

## 资讯

- **AI News** [通讯](https://buttondown.com/ainews)，每日汇总 Discord、Reddit 和 X/Twitter 上最热门的 AI 讨论
- **Last Week in AI** [播客](https://www.lastweekinai.com)，每周汇总 AI 新闻与研究
- **Latent Space** [播客](https://www.latent.space/podcast)，深度解析与访谈节目
- **Stratechery** [通讯/播客](https://stratechery.com)，科技与商业战略深度解析及新闻，许多期与 AI/Labs 有关，例如 [DeepSeek FAQ](https://stratechery.com/2025/deepseek-faq/)、[Deep Research and Knowledge Value](https://stratechery.com/2025/deep-research-and-knowledge-value/)

## 库与工具

> 市面上的库和工具很多，以下这些是我们在 Langfuse 用户中最常见的

- Vercel AI SDK，TypeScript 工具包，帮助开发者用 React、Next.js、Vue、Svelte、Node.js 等构建 AI 应用。
- LiteLLM，把 100+ LLM 当作 OpenAI GPT 模型的直接替代品使用，可选库或代理。
- Instructor，为 LLM 提供结构化输出的库。
- 快速上手 RAG/Chains/Agents 的常用框架：LangChain、LlamaIndex、Haystack
- 搜索：Exa、Firecrawl
- 浏览：Browserbase、Browser-use
- 代码沙箱：E2B
