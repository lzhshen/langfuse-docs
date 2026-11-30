---
title: 故障排查与常见问题
description: 借助并列对照的指引，解决 Python 与 JS/TS SDK 的常见问题。
category: SDKs
---

# 故障排查与常见问题

如果你在下文找不到自己的问题，可以试试 [Ask AI](https://langfuse.com/docs/ask-ai)，提交 [GitHub issue](https://langfuse.com/issues)，或联系 [support](https://langfuse.com/support)。

升级后看到 `AttributeError` 或 `is not a function` 错误？请参考 [Python v4 → v5](https://langfuse.com/docs/observability/sdk/upgrade-path/python-v4-to-v5) 与 [JS/TS v5 → v6](https://langfuse.com/docs/observability/sdk/upgrade-path/js-v5-to-v6) 迁移指南。

## 认证问题

- 确认 `LANGFUSE_PUBLIC_KEY`、`LANGFUSE_SECRET_KEY` 和 `LANGFUSE_BASE_URL` 已设置为环境变量，或作为构造参数传给 `Langfuse()`。
- 在设置阶段（不要在生产环境）使用 `langfuse.auth_check()` 确认连通性。

## 追踪不出现

- 常见原因与解决办法见[追踪缺失](https://langfuse.com/faq/all/missing-traces)。
- 确认 `tracing_enabled` 为 `True`，且 `sample_rate` 不为 `0.0`。
- 调用 `langfuse.shutdown()`（短时任务中用 `langfuse.flush()`），让排队的数据导出。
- 启用调试日志（Python 用 `debug=True` 或 `LANGFUSE_DEBUG="True"`，JS/TS 用 `LANGFUSE_DEBUG="true"` 或 `LANGFUSE_LOG_LEVEL="DEBUG"`），查看导出器输出。

## 嵌套错误或观测缺失

- 自托管用户使用基于 OTel 的 SDK 时，Langfuse 平台版本需 **>= 3.63.0**。
- 优先使用上下文管理器（`with langfuse.start_as_current_observation(...)`）来维护 OTEL 上下文。
- 如果使用[手动观测](https://langfuse.com/docs/observability/data-model#observations-traces-and-sessions)（`langfuse.start_observation()`），务必调用 `.end()`。
- 在异步代码中，依靠 Langfuse 提供的辅助函数，避免在 `await` 边界丢失上下文。
- 如果某个观测引用的父级从未到达 Langfuse，该观测会显示在追踪根节点下，而不是预期的父级之下。这通常发生在父级被过滤、被丢弃或从未发送的情况，因此请确保每个被引用的父级观测确实已导出。

## LangChain 与 OpenAI 集成问题

- 确保 Langfuse 包装器（`from langfuse.openai import openai` 或 `LangfuseCallbackHandler`）在发起 API 调用之前完成实例化。
- 检查 Langfuse、LangChain 与各模型 SDK 之间的版本兼容性。

## 媒体文件不出现

- 音频与图片负载请使用 `LangfuseMedia` 对象，并查看调试日志以发现上传错误（上传在后台线程中运行）。

## 搭配 `@vercel/otel` 时追踪缺失

- 确认使用的是 `@vercel/otel` v2 或更高版本。v2 之前的版本基于 OpenTelemetry JS SDK v1，无法接收 `LangfuseSpanProcessor`，而后者基于 OpenTelemetry JS SDK v2（[vercel/otel#154](https://github.com/vercel/otel/issues/154)）。使用 `@vercel/otel` v2+ 时，`registerOTel({ spanProcessors: [new LangfuseSpanProcessor()] })` 能正常导出追踪。
- 或者，用 `NodeSDK` 手动配置 OpenTelemetry，并注册 `LangfuseSpanProcessor`。完整示例见 [TypeScript 埋点文档](https://langfuse.com/docs/observability/sdk/instrumentation#framework-third-party-telemetry)。

[再问一个问题](https://langfuse.com/docs/ask-ai)
