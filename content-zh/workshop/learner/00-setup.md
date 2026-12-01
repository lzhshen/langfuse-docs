---
title: "00 环境准备"
description: "在本地运行工作坊应用，并配好 OpenAI 与 Langfuse 两套凭据。到这里你可以先浏览 01-base-app，然后开始在 02-tracing 中动手构建。"
---

# 00 环境准备

> **工作坊源文件**
>
> 工作坊材料维护在公开的 [`langfuse/langfuse-workshop`](https://github.com/langfuse/langfuse-workshop) 仓库中。可运行的应用、检查点分支和本地环境配置都在该仓库中。
>
> [查看此 Markdown 文件](https://github.com/langfuse/langfuse-workshop/blob/main/docs/learner/00-setup.md)

## 目标

在本地运行工作坊应用，并配好 OpenAI 与 Langfuse 两套凭据。到这里你可以先浏览 `01-base-app`，然后开始在 `02-tracing` 中动手构建。

> ⚠️ 使用 **Langfuse Cloud**，这样才能用上本工作坊介绍的最新功能。自托管实例可能版本较旧，与课程内容不一致。

## 前置条件

**Node.js `^20.19.0 || >=22.12.0`**：用 `node -v` 检查，低于该版本就先升级再安装（`nvm install 22`，或 `asdf`、`fnm`、`volta` 对应的命令）。

旧版本失败的方式很容易被误读。Vite 的平台专用二进制是可选依赖，npm 会跳过它，**且不会报错**：`npm install` 看起来安装成功，问题要到之后 `npm run dev` 无法启动 Vite 时才暴露。如果你在安装后才升级 Node，请重新运行 `npm ci`，把被跳过的二进制拉下来。

**Langfuse AI Features，其中包含 Halo。** 新建组织通常默认开启这些功能，除非有人主动关闭。如果项目中看不到 [Halo](../../docs/api-and-data-platform/features/halo.md)，由组织所有者或管理员在 **Organization Settings → General → AI Features** 中重新开启 AI Features。工作坊还会用到该开关覆盖的其他功能，例如筛选器中的 Ask AI。

## 起点

克隆工作坊仓库并进入目录，然后检出本章的环境准备检查点：

```bash
git clone https://github.com/langfuse/langfuse-workshop.git
cd langfuse-workshop
git checkout checkpoint/00-setup
```

这个检查点有意包含与 `checkpoint/01-base-app` 相同的、尚未接入追踪的基础应用。用它先确认你的 API 密钥、依赖和本地端口都能正常工作，再进入构建章节。Langfuse 密钥现在已配置好，但追踪要等你在 `02-tracing` 中添加埋点后才开始。

## 步骤 1：获取 API 密钥

1. **OpenAI**：[platform.openai.com](https://platform.openai.com) → API Keys → 创建一个。复制 `sk-...` 值；你将在步骤 3 中把它粘贴到 `.env`。
2. **Langfuse**：在 **EU region** 注册 [langfuse.com](https://langfuse.com)，创建项目，并从 **Settings → API Keys** 复制 public 与 secret 密钥。这些也将在步骤 3 中粘贴到 `.env`。
3. **AI Features**：确认项目中能看到 Halo。新建组织通常默认开启，除非有人主动关闭。如果看不到 Halo，由所有者或管理员开启 **Organization Settings → General → AI Features**。

## 步骤 2：安装 Langfuse skill 与 CLI

后面的模块会通过编码 agent 驱动 Langfuse，这需要 `langfuse` skill 和 Langfuse CLI。

把下面这段粘贴给你的编码 agent，即可安装两者：

> "Please install the `langfuse` skill from `https://github.com/langfuse/skills/tree/main/skills/langfuse`, and install the Langfuse CLI with `npm install -g langfuse-cli`."

更愿意自己安装：

```bash
# Langfuse CLI
npm install -g langfuse-cli

# Langfuse Skill:
npx skills add langfuse/skills --skill "langfuse"
```

## 步骤 3：配置 `.env`

```bash
cp .env.example .env
```

填写：

```bash
OPENAI_API_KEY=sk-...
LANGFUSE_PUBLIC_KEY=pk-lf-...
LANGFUSE_SECRET_KEY=sk-lf-...
LANGFUSE_BASE_URL=https://cloud.langfuse.com
```

其余默认值保持不动。

工作坊应用始终为服务端和辅助脚本加载本仓库的 `.env` 文件。如果你在 shell 中从其他项目导出了 `LANGFUSE_*`、`OPENAI_*` 或 `DATASET_NAME`，它们不会覆盖这个文件。要修改工作坊配置，请编辑 `.env`。

这些值只保留在你本地的 `.env` 中。不要把真实 API 密钥粘贴到共享的工作坊笔记、会话记录、截图或聊天消息里。

## 步骤 4：安装并运行

```bash
npm install
npm run dev
```

编辑期间保持 `npm run dev` 运行。客户端改动通过 Vite 热更新；服务端代码和 `.env` 改动会自动重启 API。正常的课堂修改不需要停止再启动应用。

打开 [http://127.0.0.1:3333](http://127.0.0.1:3333) 访问 Dad IT Support Agent 界面。

## 步骤 5：确认看到的内容

你应该看到 **Dad IT Support Agent** 聊天界面：

- 顶部是 Specs 吉祥物
- Specs 发来的问候
- 问候语下方的建议选项
- 右侧的 iPhone 面板（「Dad」 与 iPhone 15 详情）

![Specs 如何处理一张工单：一个 agent、两个工具、一个模型，每一跳都是追踪中的一个观测。](https://raw.githubusercontent.com/langfuse/langfuse-workshop/main/docs/images/specs_illustration.png)

## 如何验证已完成

- `npm run dev` 正在运行，界面在 `http://127.0.0.1:3333` 加载。
- 浏览器显示 Specs 的问候语，而不是报错。
- 点击任一建议选项，会从模型返回真实的 iPhone 回答。

## 结束状态

环境已就绪。要按步骤推进工作坊，可以先浏览 `01-base-app` 了解应用全貌，然后检出 `checkpoint/02-tracing` 开始第一次代码改动。
