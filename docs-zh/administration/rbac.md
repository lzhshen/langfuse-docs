---
title: 访问控制（RBAC）
description: Langfuse 提供完备的 RBAC 能力，可在不同组织与项目之间管理项目共享和权限。
sidebarTitle: 访问控制（RBAC）
---

# Langfuse 中基于角色的访问控制

Langfuse 的基于角色的访问控制（RBAC）围绕用户、组织、项目和角色展开：

- `Users` 是[通过身份验证](https://langfuse.com/docs/administration/authentication-and-sso)后访问 Langfuse 的个人
- `Organizations` 是包含项目的顶层实体。
- `Projects` 汇集全部 Langfuse 数据，用来实现细粒度的基于角色的访问控制（RBAC）。
- `Roles` 定义用户在组织和项目内的权限：
  - 默认情况下，用户在组织层级被分配一个角色。
  - 如果需要更细粒度的控制，可以为用户分配项目角色。当你想在同一组织内为不同项目区分权限时，这很有用。

`API Keys` 用于向 Langfuse API 做身份验证。它们与某个项目关联，可以用编程方式访问该项目的数据。API 密钥不绑定到用户。

```mermaid
graph LR
  A["User (via UI)"] -->|role| B[Organization]
  B -->|1:n| C[Projects]
  A -.->|optional: project-role| C
  D[API Keys] -->|n:1| C
```

## 访问组织与项目

你可以使用顶部导航栏的下拉菜单，在组织和项目之间轻松切换。

_[视频：切换组织与项目](https://static.langfuse.com/docs-videos/project_menu.mp4)：左上角的面包屑。点击组织名称（Acme Corp）可列出你所属的组织和「New Organization」，然后点击项目名称（customer-support）可列出该组织的项目和「New Project」。_

## 角色与权限范围

- `Owner`：拥有全部权限
- `Admin`：可以编辑项目设置，并授予其他用户访问权限
- `Member`：可以查看全部指标并创建评分，但不能配置项目
- `Viewer`：对项目和组织只有只读访问权限，大部分配置都被隐藏
- `None`：对组织没有默认访问权限，适用于只应访问单个项目的用户
- `AI Gateway`（仅组织级）：可以调用 [AI Gateway](https://langfuse.com/docs/gateway/overview)、管理自己的网关密钥，并查看自己用量的[分析](https://langfuse.com/docs/gateway/features/analytics)，但无法访问项目或组织的其他设置。仅当组织可使用该网关时显示。

export function RolePermissionTable({ roleScopes }) {
return (

      {Object.entries(roleScopes).map(([role, scopes]) => (

          {role}
          {scopes
            .sort((a, b) => a.localeCompare(b))
            .map((scope) => (

                {scope}

            ))}

      ))}

);
}

<Accordion type="single" collapsible>
  <AccordionItem value="organization-scopes">
    <AccordionTrigger>组织级权限范围</AccordionTrigger>
    
  </AccordionItem>
  <AccordionItem value="project-scopes">
    <AccordionTrigger>项目级权限范围</AccordionTrigger>
    
  </AccordionItem>
</Accordion>

### 如何阅读权限范围

每个权限范围都是 `resource:action` 形式。`read` 授予查看权限；`CUD`（创建、更新、删除）授予修改权限。项目级的 `Admin` 角色拥有 `Owner` 的全部项目权限范围，唯独没有 `project:delete`。上表中的几个实际结论：

| 你希望用户能够…                                                                                                                   | 最低角色                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 查看追踪、仪表盘、提示词、数据集和评估器                                                                                          | 项目上的 `Viewer`（`project:read`、`dashboards:read`、`prompts:read`、…）                       |
| 从 UI 导出数据                                                                                                                    | `Member`（`batchExports:create`、`batchExports:read`）                                          |
| 设置 [Blob Storage 导出](https://langfuse.com/docs/api-and-data-platform/features/export-to-blob-storage)                         | `Admin`（`integrations:CRUD`）                                                                  |
| 创建评分、数据集、提示词或评估器                                                                                                  | `Member`                                                                                        |
| 创建、更新或删除告警，包括其指标、过滤器和阈值                                                                                    | `Member`（`alerts:CUD`）                                                                        |
| 将同一项目中已有的告警自动化规则挂载到某个告警                                                                                    | `Member`（`alerts:CUD`、`automations:read`）                                                    |
| 创建、更新或删除通知自动化规则                                                                                                    | `Admin`（`automations:CUD`）                                                                    |
| 创建或删除项目 API 密钥、LLM 连接或集成                                                                                           | `Admin`（`apiKeys:CUD`、`llmApiKeys:create`、`integrations:CRUD`）                              |
| 删除追踪或删除项目                                                                                                                | 追踪需要 `Admin`（`traces:delete`）；项目需要 `Owner`（`project:delete`）                       |
| 查看或管理组织的 LLM 连接                                                                                                         | 组织 `Admin`（`organizationLlmApiKeys:read`、`organizationLlmApiKeys:CUD`）                     |
| 查看或管理[组织模型定义](https://langfuse.com/docs/observability/features/token-and-cost-tracking#organization-model-definitions) | 组织 `Admin`（`organizationModels:read`、`organizationModels:CUD`）                             |
| 创建组织 API 密钥、删除组织或管理计费                                                                                             | 组织 `Owner`（`organization:CRUD_apiKeys`、`organization:delete`、`langfuseCloudBilling:CRUD`） |
| 调用 [AI Gateway](https://langfuse.com/docs/gateway/overview) 并创建自己的网关密钥                                                | 组织 `AI Gateway` 或 `Member`（`gateway:invoke`）                                               |
| 查看自己用量的 [AI Gateway 分析](https://langfuse.com/docs/gateway/features/analytics)                                            | 组织 `AI Gateway`（`gateway:invoke`）                                                           |
| 设置 AI Gateway：提供商凭据、模型、数据摄取模式和服务账号密钥                                                                     | 组织 `Admin`（`gateway:manage`）                                                                |

用户在项目中的实际角色，是分配给他的[项目级角色](#项目级角色)（如果分配过），否则就是他的组织角色。把项目角色设为 `None` 意味着该项目「不覆盖组织角色」。如果用户在某个项目中的实际角色缺少 `project:read`，该项目对他完全隐藏，这也是为什么组织内的 `Viewer` 或 `None` 成员在授予项目角色之前，访问项目端点时会看到 `Forbidden`。

拥有 Admin 或 Owner 角色的平台团队可以配置通知自动化规则。随后拥有 Member 角色的产品团队就能自行创建告警并挂载这些已有自动化规则，无需 Admin 协助。Member 自己不能创建、编辑或删除自动化规则。详情参见[告警权限](https://langfuse.com/docs/observability/features/alerts#permissions)。

## 管理用户

### 向组织添加新用户

在组织设置中，你可以通过邮箱地址添加用户并为其分配角色。对方会收到一封邮件通知，登录后即可访问该组织。还没有 Langfuse 账号的用户，在注册之前会显示为待接受的邀请。

### 修改用户角色

任何拥有 `organizationMembers:CUD` 权限的用户都可以在组织设置中修改某个用户的角色。这会改变该用户在该组织所有项目中的权限。用户只能分配低于或等于自己角色的角色。

## 管理项目

### 添加新项目

任何拥有 `projects:create` 权限的用户都可以在 Langfuse 组织中创建新项目。

### 将项目转移到其他组织

只有拥有 `projects:transfer_org` 权限的用户才能把项目转移到其他组织。该操作会将项目从当前组织移除，并添加到新组织。对项目的访问权限取决于新组织中配置的角色。

在此过程中不会丢失任何数据，所有项目设置、数据和配置都会转移到新组织。项目保持完全可用，API 密钥、设置（访问管理除外）和数据均保持不变并与项目关联。所有功能（例如追踪、提示词管理）都会继续正常工作，不会中断。

## 项目级角色

**该功能在哪可用？**

| 方案        | 可用性              |
| ----------- | ------------------- |
| Hobby       | 不可用              |
| Core        | 不可用              |
| Pro         | 需要 Teams 附加组件 |
| Enterprise  | 可用                |
| Self Hosted | 企业版              |

默认情况下，用户继承其所属组织的角色。如果需要更细粒度的控制，可以在项目层级为用户分配角色。当你想在同一组织内为不同项目区分权限时，这很有用。

如果分配了项目级角色，它会在该项目中覆盖组织级角色。

如果你只想让用户访问组织内的部分项目，可以把他们的组织级角色设为 `None`，然后为他们分配项目级角色。

## API 密钥

API 密钥用于对[公开 API](https://langfuse.com/docs/api-and-data-platform/features/public-api) 和 SDK 的调用做身份验证。它们不绑定到用户：

- **项目 API 密钥**（`pk-lf-…` / `sk-lf-…`）作用于单个项目，在 **Project Settings → API Keys** 中创建。管理它们需要 `apiKeys:CUD` 权限范围（项目上的 `Owner` 或 `Admin`）；`Member` 可以看到列表。
- **组织 API 密钥**作用于整个组织，与[组织管理 API](https://langfuse.com/docs/administration/scim-and-org-api) 配合使用。管理它们需要 `organization:CRUD_apiKeys` 权限范围（组织 `Owner`）。

**密钥只在创建时显示一次。**Langfuse 只存储密钥的单向哈希，因此无法再次显示，支持团队也无法找回。设置页只显示每个密钥的公开密钥和打码预览（`sk-lf-...1234`）。如果丢失了密钥，请新建一个并删除旧的；没有单独的「轮换」操作，轮换就是这两步。删除密钥会立即使其失效，所以请先把应用切换到新密钥，再删除旧密钥。你还可以为密钥设置过期日期，并用 **Last used** 列找出可以安全删除的密钥。

### 项目 API 密钥权限

**该功能在哪可用？**

| 方案        | 可用性 |
| ----------- | ------ |
| Hobby       | 可用   |
| Core        | 可用   |
| Pro         | 可用   |
| Enterprise  | 可用   |
| Self Hosted | 可用   |

创建项目 API 密钥时，在 **Permissions** 下选择一组权限，以限制该密钥能做的事。为每个集成授予覆盖其职责的最窄权限集：

| 权限                | 访问范围                                  | 典型用途                                                                               |
| ------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------- |
| Full access（默认） | 项目内的全部读写权限。                    | 管理 API 密钥、成员和项目设置的管理脚本                                                |
| Developer           | 调试追踪、构建数据集，并从 SDK 运行实验。 | 使用 Langfuse 构建应用的本地或云端编码环境                                             |
| Viewer              | 对项目数据的只读访问。                    | 报表、导出、基于公开 API 构建的仪表盘                                                  |
| Application         | 为你的应用发送追踪并获取提示词和 skills。 | 通过 SDK 或 OpenTelemetry 埋点部署的应用                                               |
| Scores ingestion    | 仅提交评分。                              | [Web 应用中的用户反馈](https://langfuse.com/docs/observability/features/user-feedback) |

在这些权限推出之前创建的密钥保留原有访问范围。密钥的权限集在创建后无法更改。请改为用另一组权限创建新密钥。

## 相关资源

- [SCIM 与组织 API](https://langfuse.com/docs/administration/scim-and-org-api)，用编程方式管理用户、角色、项目和 API 密钥
- [如何组织项目与环境](https://langfuse.com/faq/all/managing-different-environments)，用于生产、预发布和开发环境

## GitHub Discussions
