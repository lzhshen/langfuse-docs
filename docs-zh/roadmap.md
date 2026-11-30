---
title: 路线图
description: 了解 Langfuse 当前的产品重点方向。
---

# Langfuse 路线图

Langfuse 是[开源](https://langfuse.com/open-source)项目，我们希望项目的发展方向保持透明。本页概述我们当前投入的产品领域。

本路线图只表示方向，并不承诺交付某个功能或某个日期。随着我们从用户和社区中获得反馈，优先级可能会变化。

每个季度，我们都会举办一场 Langfuse town hall，演示新功能并讨论接下来的计划。观看下方的最新录像，或[订阅我们的活动日历](https://langfuse.com/events)获取下一场活动的通知。

<iframe
  width="100%"
  className="aspect-video rounded mt-5 max-w-md"
  src="https://www.youtube-nocookie.com/embed/1PxJrd6NFck?rel=0"
  title="Langfuse Town Hall: AI Gateway Launch, Topics Preview, New Evals and Roadmap"
  frameBorder="0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerPolicy="strict-origin-when-cross-origin"
  allowFullScreen
></iframe>

## 🚧 进行中与接下来

### 新能力

- **正式发布 [AI Gateway](https://langfuse.com/docs/gateway/overview)**
  - 扩大模型和提供商的支持范围。
  - 增加回退机制，在模型或提供商不可用时保持请求正常流转。
  - 通过 SCIM 开通用户。
  - 增加护栏和 PII 脱敏，对请求和响应执行策略。
  - 扩展编码 agent 的支出控制，支持按团队设置预算，以及按用户和按团队控制模型访问。
- **Agent 对话记录**
  - 在追踪和会话之间扩展统一的对话记录表示形式，让长时间运行的 agent 交互更易阅读。
  - 把对话记录作为 Topics 和其他改进流程的基础。
- **[Halo](https://langfuse.com/docs/api-and-data-platform/features/halo) 改进**
  - 借助能力更强的沙箱工具，帮助用户完成 LLM-as-a-judge 校准等工作流。
  - 推出 Halo 循环，自动执行周期性工作流。
  - 推出 Halo 报告和应用，在你的 Langfuse 数据之上构建自定义视图。
- **MCP server 改进**
  - 为 MCP server 增加 OAuth 认证，使其能够遵循用户级权限。
  - 提升可靠性，并开放更多有明确倾向的工具，帮助 agent 表现更好。
- **Agent 视图**
  - 为每个用 Langfuse 观测的 agent 提供一个概览页。
- **评估**
  - 基于观测优先的数据模型，用多 span、会话和轨迹评估来评估完整的 agent 交互。
  - 原生支持 Harbor 框架，在沙箱环境中运行评估和实验。
  - 为评估评分增加语义取值范围，让结果更易解读。
- **安全与认证改进**
  - 为 API 密钥增加细粒度权限，包括网关专属的访问权限。
  - 支持用户所有和服务账号的 API 密钥。
  - 增加组织级 API 密钥，可跨多个项目写入。
  - 支持自定义用户角色和用户组。
  - 把组织限制在你的邮箱域名内，并自动邀请新的团队成员。
- **用量可见性与成本控制**
  - 为组织管理员按项目、环境和 span 名称细分 Langfuse 用量。
  - 在数据存储之前，用服务端过滤、采样、用量限制和数据脱敏（包括 PII）来控制数据摄取。
- **数据平台**
  - 通过 API 和 MCP 开放查询构建器，以便以编程方式或从编码 agent 对 Langfuse 数据运行灵活的指标查询。
  - 用高性能的分组和聚合加速元数据分析。
- **UI/UX**
  - 持续改进新的统一 UI。
  - UI 无障碍体验。

### 自托管改进

- 批量处理更多 S3 摄取事件以降低成本。
- 分阶段把数据摄取工作迁移到 Rust，以降低延迟和成本。
- 确保所有新功能在自托管和各家云服务商上均可使用。

## ✅ 最近发布

export const ChangelogList = () => (

  <ul className="list-disc list pl-6">
    {changelogSource
      .getPages()
      .sort(
        (a, b) =>
          new Date(String(b.data.date || 0)).getTime() -
          new Date(String(a.data.date || 0)).getTime(),
      )
      .slice(0, 10)
      .map((page) => (
        <li
          className="my-2"
          id={page.url.replace("/changelog/", "")}
          key={page.url.replace("/changelog/", "")}
        >
          <Link href={page.url} variant="underline">
            <span>{page.data.title}</span>
          </Link>
          <span className="text-primary/60 ml-2 hidden sm:inline">
            {page.data.date
              ? `(${new Date(String(page.data.date)).toLocaleDateString(
                  "en-US",
                  {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  },
                )})`
              : null}
          </span>
        </li>
      ))}
  </ul>
);

最近 10 条 [changelog](https://langfuse.com/changelog) 更新：

订阅以不定期接收新功能的邮件更新。

在 https://langfuse.com/changelog 订阅 Langfuse 产品更新简报。

## 共建路线图

你的反馈能帮助我们决定优先做什么：

- 提出[功能或改进建议](https://langfuse.com/ideas)，或为其他用户的想法投票。
- 报告 [bug](https://langfuse.com/new-issue)。
- 在 [Discord](https://langfuse.com/discord) 上与应用社区讨论你的使用场景。
- 参加 [community hour](https://langfuse.com/events)，与 Langfuse 团队交流。
