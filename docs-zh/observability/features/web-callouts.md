---
title: Web Callouts
description: 从 Langfuse 中的追踪、观测或会话触发一次 HTTP 回调。
sidebarTitle: Web Callouts
---

# Web Callouts

借助 Web Callouts，项目成员可以在 Langfuse UI 中从追踪、观测或会话触发一个事先配置好的后端 HTTP 请求。用它把调试工作流接到内部工具、支持系统、故障处理流程或自定义的调查服务上。

与[提示词 Webhook](https://langfuse.com/docs/prompt-management/features/webhooks-slack-integrations)不同，Web Callouts 需要从 UI 手动触发。用户点击该操作时，Langfuse 会从后端同步发出请求。

Web Callouts 只发送标识符：追踪 ID、观测 ID、会话 ID 以及项目 ID。
如果你的工作流需要更多数据，请在你自己的后端从 Langfuse API 获取。

_[视频：设置并触发 Web Callout](https://static.langfuse.com/docs-videos/web-callouts.mp4)：项目设置 > 集成 > Web Callouts。点击「Add endpoint」，输入名称、端点 URL 和提示消息，然后点击「Save endpoint」。接着打开一条追踪，打开追踪头部里的选项菜单并点击该 callout。提示消息确认后端请求已成功。_

## 配置 Web Callout

打开**项目设置** > **集成** > **Web Callouts**，创建一个 callout 端点。配置新的 callout 需要 Admin/Owner（`integrations:CRUD`）权限。
Callout 按项目配置，项目内的**所有**用户都可以调用。

配置项：

- **名称：** 显示在操作菜单中，例如 `Add to Support Tool`。
- **URL：** 接受 `POST` 请求的 HTTP 或 HTTPS 端点。支持自定义端口。
- **成功提示消息：** 在你的端点返回成功响应后显示。
- **启用：** 已禁用的 callout 会从操作菜单中隐藏。
- **请求头：** 可选的静态请求头，例如 `Authorization: Bearer <token>`。

## 触发 Web Callout

配置完成后，拥有项目读取权限的用户可以从以下位置触发 callout：

- 追踪详情上的操作菜单。
- 观测详情上的操作菜单。
- 会话详情的头部。

用户点击该操作时，Langfuse 立即发送请求。只有你的端点返回 2xx 响应后，UI 才会显示成功提示。
请求会在 5 秒后超时。调用不会重试，并且受到频率限制。

## 请求负载

Langfuse 发送的 JSON `POST` 请求结构如下：

```json filename="web-callout-payload.json"
{
  "version": 1,
  "items": [
    {
      "projectId": "project-id",
      "traceId": "trace-id",
      "observationId": null,
      "sessionId": "session-id"
    }
  ]
}
```

注意：除 `projectId` 之外，所有 ID 字段都可以为 null。
发送请求前，Langfuse 会校验追踪、观测和会话是否属于该项目。

## 端点要求

你的端点必须：

- 接受 `POST` 请求，并带 `Content-Type: application/json`。
- 在 5 秒内返回任意 2xx 状态码。

非 2xx 响应、网络错误、无效 URL 和超时，都会被 Langfuse 视为 callout 失败，并显示错误提示。

Web Callouts 不会重试，Langfuse 也不保留投递日志。

## 身份验证与请求头

你可以配置用于身份验证的静态请求头，例如 `Authorization` 或 `X-API-Key`。
请求头的值在静态存储时加密，并从 Langfuse 后端发出。编辑现有请求头但不修改其名称时，将值留空会保留已存储的加密值。

Langfuse 会自动设置 `Content-Type: application/json` 和 `User-Agent: Langfuse/1.0`。
以下请求头名称无法配置：`content-length`、`content-type`、`cookie` 和 `host`。
