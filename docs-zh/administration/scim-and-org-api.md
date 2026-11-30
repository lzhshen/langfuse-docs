---
title: SCIM 与组织 API
sidebarTitle: SCIM 与组织 API
description: Langfuse 是开放的，旨在通过自定义工作流和集成进行扩展。你可以使用这些端点自动化 Langfuse 组织上的项目和用户管理。
---

# SCIM 与组织密钥作用域的 API 路由

**该功能在哪里可用？**

| 方案       | 可用性 |
| ---------- | ------ |
| Hobby      | 不可用 |
| Core       | 不可用 |
| Pro        | 不可用 |
| Enterprise | 可用   |
| 自托管     | 企业版 |

通过组织作用域的 API 密钥，你可以管理项目、用户以及项目/组织成员身份（参见 [RBAC 文档](https://langfuse.com/docs/administration/rbac)）。

Langfuse 是开放的，旨在通过自定义工作流和集成进行扩展。
你可以使用这些端点自动化 Langfuse 组织上的项目和用户管理。

本文档涵盖组织管理 API、兼容 SCIM 的用户预配端点，并包含一份为 Langfuse 设置 Okta 身份验证与用户预配的完整指南。

如果你自托管 Langfuse，可以使用 [Instance Management API](https://langfuse.com/self-hosting/administration/instance-management-api) 在实例范围内管理组织。

## 身份验证

使用 [Basic Auth](https://en.wikipedia.org/wiki/Basic_access_authentication) 对 API 进行身份验证。
组织作用域的 API 密钥可以通过 [Instance Management API](https://langfuse.com/self-hosting/administration/instance-management-api) 创建，也可以在 Langfuse UI 的组织设置中创建。

示例：

```bash
curl -u public-key:secret-key https://cloud.langfuse.com/api/public/projects/{projectId}/apiKeys
```

## 组织管理

所有适用的端点都标记为 `(requires organization-scoped API key)`。
包括以下路由：

- `POST /api/public/projects`
- `PUT /api/public/projects/{projectId}`
- `DELETE /api/public/projects/{projectId}`
- `GET /api/public/projects/{projectId}/apiKeys`
- `POST /api/public/projects/{projectId}/apiKeys`
- `DELETE /api/public/projects/{projectId}/apiKeys/{apiKeyId}`
- `PUT /api/public/organizations/memberships`
- `GET /api/public/organizations/memberships`
- `PUT /api/public/projects/{projectId}/memberships`
- `DELETE /api/public/projects/{projectId}/memberships`

参见 [API Reference](https://api.reference.langfuse.com) 了解更多细节。

## 通过 SCIM 管理用户

此外，我们还实现了以下兼容 [SCIM](https://datatracker.ietf.org/doc/html/rfc7642) 的端点。
使用 `/api/public/scim` 作为它们的基础 URI。

要在 Langfuse 中创建新用户，你可以使用 SCIM 风格的端点和 `POST /Users`。
如果邮箱尚不存在，这会创建新用户。
然后它会将该用户以角色 `NONE` 加入组织（除非提供了 `roles` 属性，参见[下方的 Okta 指南](#okta)）。

要在之后更改用户的组织角色，发送 `PUT /Users/{id}`，带上 `active: true` 和新角色，把新角色放在 `roles` 中，例如 `"roles": ["ADMIN"]`。
Okta 就是这样推送角色变更的，参见[在 Okta 中更新用户角色](#更新用户角色)。

- 只使用 `roles` 的第一个值。
- 如果 `roles` 缺失或为空，用户的当前角色保持不变。因此，不发送角色的周期性 IdP 同步不会降级任何人的角色。
- 授予或移除 `OWNER` 需要具有完全访问权限的组织 API 密钥。组织的最后一位所有者不能被降级或移除。
- SCIM 只设置组织角色。项目级角色通过项目成员身份端点管理（见上文）。

  当 SCIM 取消预配并重新预配用户时（例如在初始 SCIM 设置或 IdP 同步期间），用户的组织角色可能被 SCIM `roles` 属性中配置的角色覆盖（默认为 `NONE`）。
  为避免意外降级角色，在启用 SCIM 预配**之前**，请确保 IdP 中的 `roles` 属性设置为正确的值，例如组织所有者设为 `OWNER`。

要从组织中移除用户，调用 `DELETE /Users/{id}` 端点。
这不会删除用户本身，只删除其与组织的成员关系。

SCIM 预配不设置密码。
请求体中的 `password` 属性会被接受以保持兼容——Okta 在每次创建用户时都会发送占位值，即使密码同步已禁用——但 Langfuse 会忽略它，因此预配的用户永远不会从 SCIM 获得凭据。
预配的用户通过单点登录（SSO）登录，或通过「忘记密码」流程自行设置密码，该流程会确认你控制该邮箱地址。

要通过 SSO 验证预配用户，你需要：

- Langfuse Cloud：配置 Enterprise SSO 提供方（[文档](https://langfuse.com/security/auth)）。
- 自托管：为你的 SSO 提供方配置 `AUTH_<PROVIDER>_ALLOW_ACCOUNT_LINKING`，以确保用户账户正确关联 [SSO Docs](https://langfuse.com/self-hosting/security/authentication-and-sso#additional-configuration)。

以下 SCIM 端点可用：

- `GET /ServiceProviderConfig`
- `GET /ResourceTypes`
- `GET /Schemas`
- `GET /Users`
- `POST /Users`
- `GET /Users/{id}`
- `PUT /Users/{id}`（预配、取消预配或更改组织角色）
- `PATCH /Users/{id}`（仅 `replace` `active`，用于预配或取消预配）
- `DELETE /Users/{id}`

### SCIM 供应商指南

#### Okta

本指南介绍如何为 Langfuse 设置 Okta 用户预配。

**Okta 要求使用两个独立的应用。** Okta 不支持在[自定义 OIDC 应用上启用 SCIM](https://support.okta.com/help/s/article/configure-scim-for-a-custom-oidc-app?language=en_US)。
请配置：

1. 一个用于 SSO 的 **OIDC 应用**——参见 [身份验证与 SSO → Okta](https://langfuse.com/docs/administration/authentication-and-sso#okta)
2. 一个用于 SCIM 预配的独立 **SAML 应用**——步骤如下

SCIM/SAML 应用上的 SSO 设置不需要生效；Langfuse 使用 OIDC 应用进行身份验证。

_[视频：设置 Okta SCIM 预配](https://static.langfuse.com/docs-videos/2025-08-06-okta-scim-setup.mov.mp4)：在 Okta 管理控制台中：创建一个名为 Langfuse SCIM 的 SAML 2.0 应用，把 Audience URI 设为 langfuse，将 Provisioning 设为 SCIM，并在 SCIM 连接中填入以 /api/public/scim 结尾的基础 URL、唯一标识符 userName 和 Basic Auth。在 Langfuse 中，进入组织设置 > 「API 密钥」>「创建新的 API 密钥」；把公钥粘贴为用户名、密钥粘贴为密码，然后测试连接器。启用 Create Users、Update User Attributes 和 Deactivate Users，在 Profile Editor 中添加 roles 属性，并分配一个具有 Member 角色的用户。该用户随后会出现在 Langfuse 的组织设置 > 「Members」中。_

Langfuse 支持 SCIM 2.0 协议进行用户预配。
OIDC SSO 应用就绪后，为 SCIM 创建第二个 Okta 应用：

1. **为 SCIM 创建 SAML 应用**（与 OIDC SSO 应用分开）：
   - 登录 Okta 管理控制台。
   - 前往 **应用** > **创建应用集成**。
   - 选择 **SAML 2.0** 作为登录方式，然后点击 **下一步**。
   - 填写应用设置。使用你的自托管域名或某个 Langfuse Cloud 域名。
     - **App name**：`Langfuse SCIM`
     - **Single sign-on URL**：`https://your-langfuse-domain.com`（仅占位——Langfuse 通过 OIDC 应用进行身份验证，而非此 SAML SSO URL）
     - **Audience URI**：`langfuse`
   - 点击 **下一步**，然后点击 **完成**。
2. **配置 SCIM 设置**：
   - 在 **常规** 标签页中，将 `Provisioning` 设为 SCIM。
   - 在 **预配** 标签页中，编辑你的 **SCIM Connection**。
   - 输入你的凭据：
     - **SCIM connector base URL**：`https://your-langfuse-domain.com/api/public/scim`
     - **Unique identifier field for users**：`userName`
     - **Supported provisioning actions**：`Import new Users and Profile Updates`、`Push New Users`、`Push Profile Updates`
     - **Basic Auth - Username**：组织 API 密钥的公钥。在 Langfuse 的 **组织设置** > **API 密钥** > **创建新的 API 密钥** 中创建一个。
     - **Basic Auth - Password**：同一个组织 API 密钥的密钥。
   - 测试 API 凭据，然后点击 **保存**。
3. **配置预配**：
   - 在 **预配** 标签页中，启用以下选项：
     - **Create Users**
     - **Update User Attributes**
     - **Deactivate Users**
   - 点击 **保存**。
4. **添加默认用户权限**（可选）：
   - 在 **预配** 标签页中，进入 Profile Editor 并添加新的 `roles` 属性：
     - **Data type**：`string array`
     - **Display Name**：Langfuse Roles
     - **Variable Name**：`roles`
     - **External Name**：`roles`
     - **External Namespace**：`urn:ietf:params:scim:schemas:core:2.0:User`
     - **Attribute members**：`NONE`、`VIEWER`、`MEMBER`、`ADMIN`、`OWNER`
     - **Attribute type**：`Personal`
   - 在 **预配** 标签页中，修改 `roles` 属性以为新用户设置默认权限。
   - 你可以为应用的所有用户设置它，以提供默认值。将其设为 "NONE"、"VIEWER"、"MEMBER"、"ADMIN" 或 "OWNER"。
5. **分配用户**：
   - 前往 **分配** 标签页。
   - 点击 **分配** > **分配给人员**。
   - 选择要分配到 Langfuse SCIM 应用的用户。你可以在这里覆盖角色。
   - 点击 **完成**，然后点击 **保存**。
   - 用户应作为 Member 出现在你的 Langfuse 组织中。

##### 更新用户角色

用户预配完成后，Okta 会让其 Langfuse 组织角色与 `roles` 属性保持同步：

1. 在 Langfuse SCIM 应用中，打开 **分配** 标签页。
2. 点击用户旁的编辑（铅笔）图标。
3. 将 **Langfuse Roles** 改为新角色，然后点击 **保存**。

Okta 会以 `PUT /Users/{id}` 请求将更改发送给 Langfuse，Langfuse 更新用户的组织角色。
这需要启用 **Push Profile Updates**（第 2 步）和 **Update User Attributes**（第 3 步）。

Okta 是其管理的角色的唯一事实来源：如果你在 Langfuse UI 中更改用户的角色，Okta 下次推送该用户的配置文件时会将其覆盖。

##### 故障排查

- **用户被预配为 NONE/VIEWER 权限，而不是预期的 `role`**：这通常发生在 `roles` 的属性类型为 `Group` 而非 `Personal` 时。
- **启用 SCIM 后用户失去角色**：在初始 SCIM 设置期间，如果用户被取消预配并重新预配，其组织角色会被 SCIM `roles` 属性中的值覆盖。如果 IdP 中未配置角色，默认为 `NONE`。要修复此问题，请在预配之前确保 IdP 配置文件中设置了正确的角色（包括为组织所有者设置 `OWNER`）。
- **Okta 中的角色变更未出现在 Langfuse 中**：检查是否启用了 **Update User Attributes**，以及 `roles` 属性类型是否为 `Personal`。推送失败会列在 Okta 管理控制台的 **仪表盘** > **任务** 下。除非用于 SCIM 的组织 API 密钥具有完全访问权限，否则授予或移除 `OWNER` 的推送会以 `403` 失败。
