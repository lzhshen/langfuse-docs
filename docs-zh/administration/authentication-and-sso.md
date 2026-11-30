---
title: 身份验证与 SSO
sidebarTitle: 身份验证与 SSO
description: Langfuse 中单点登录（SSO）方式概述
---

# 身份验证与 SSO

默认情况下，Langfuse 支持邮箱/密码、社交登录（使用 Google、GitHub、Microsoft 登录），以及通过 ClickHouse Cloud 进行身份验证。

为了提升安全性，你还可以通过 OIDC 配置 Enterprise SSO（例如 Okta、Authentik、GitHub Enterprise、OneLogin、Azure AD、Keycloak、JumpCloud 等）。

有关授权的更多细节，请参见 [RBAC 文档](https://langfuse.com/docs/administration/rbac)。

对于自托管实例，请参见[自托管身份验证与 SSO 指南](https://langfuse.com/self-hosting/security/authentication-and-sso)。

## 邮箱/密码身份验证

默认情况下，Langfuse 使用邮箱和密码身份验证。Langfuse 强制执行标准的密码复杂度要求。

如果你通过社交登录注册，可以在登录页面通过「重置密码」链接添加密码。

## 社交登录与提供方登录

为简化访问，用户可以使用已有的提供方账号登录：

- Google
- GitHub
- Microsoft（Azure AD/Entra ID）
- ClickHouse Cloud

出于安全原因，Langfuse 不支持在 Google、GitHub 或 Microsoft 登录之间切换，也不支持在用邮箱/密码注册之后再使用这些社交登录注册。如下文所述，ClickHouse Cloud 支持显式的账号关联。

## ClickHouse Cloud 身份验证

用户可以使用自己的 [ClickHouse Cloud](https://clickhouse.com/cloud) 账号登录 Langfuse Cloud。
该提供方在所有 Langfuse Cloud 区域都可用，并与其他登录选项一起显示在登录页面上。

细节：

- **账号关联：** 与其他社交登录不同，用已存在 Langfuse 账号的邮箱通过 ClickHouse Cloud 登录会关联这两个账号。现有的项目、成员关系和 API 密钥都会保留，因此用户可以从邮箱/密码或其他社交登录切换到 ClickHouse Cloud，而无需创建新账号。
- **登录：** 在登录页面上，点击 **使用 ClickHouse Cloud 登录**，并用你的 ClickHouse Cloud 账号完成身份验证。

## Enterprise SSO 与 SSO 强制

**该功能在哪些版本可用？**

| 套餐        | 可用性              |
| ----------- | ------------------- |
| Hobby       | 不可用              |
| Core        | 不可用              |
| Pro         | 需要 Teams 附加组件 |
| Enterprise  | 可用                |
| Self Hosted | 可用                |

Langfuse 仅通过 OIDC 支持 **Enterprise SSO**（例如 Okta、Authentik、OneLogin、Azure AD、Keycloak、WorkOS、JumpCloud 等）。不支持 SAML。

细节：

- **迁移：** 使用邮箱/密码或社交登录注册的现有用户，会在 Enterprise SSO 提供方设置完成后自动迁移过去。
- **授权：** Enterprise SSO 不会在注册时为新用户自动预配[角色](https://langfuse.com/docs/administration/rbac)。用户必须被邀请加入组织，可以通过 UI（设置 > 成员）或 [SCIM API](https://langfuse.com/docs/administration/scim-and-org-api)。
- **登录：** 要用 Enterprise SSO 提供方登录，请（1）输入你的邮箱地址，（2）点击「继续」。你将被重定向到 Enterprise SSO 提供方进行身份验证。

  ![SSO 登录流程](https://langfuse.com/images/security/sso-signin.png)

### 在 Langfuse Cloud 上配置 Enterprise SSO

组织管理员可以直接在 **组织设置 > SSO** 中配置 Enterprise SSO。

<Steps>

### 验证域名

1. 进入 **组织设置 > SSO**。
2. 在 **验证域名** 区域，点击 **添加域名** 并输入要验证的域名。
3. 把 Langfuse 提供的 DNS TXT 记录复制到你的 DNS 提供方。
4. 等待 DNS 传播，然后点击 **验证** 来验证该域名。

配置 SSO 之前必须先完成域名验证。这确保只有控制某个域名的组织才能为其配置 SSO。

如果验证失败，请确认记录的名称与值完全匹配，去掉多余的引号，并在传播完成后重新检查。很多 DNS 提供方几分钟即可生效，但也可能需要长达 24 小时。

### 配置 SSO

1. 在 **SSO 配置** 区域，点击要设置的已验证域名旁边的 **配置 SSO**。
2. 复制 Langfuse 提供的回调 URL，并把该 URL 加入你的 IdP 应用的重定向/回调 URL 允许列表。
3. 输入你的 IdP 中的签发者 URL、客户端 ID 和客户端密钥，然后保存配置。
4. 用来自已验证域名的用户测试登录。

GitHub 与 GitHub Enterprise 不提供标准的 OIDC 发现端点。Langfuse 无法在设置过程中预先校验这些签发者 URL。请再次核对你的 IdP 中的签发者与回调 URL 允许列表，并在保存后立即执行一次测试登录，以便在全量启用前发现问题。

</Steps>

#### 强制 SSO 时避免账号被锁定

强制启用 SSO 不会终止已经活跃的会话。即使已启用强制，你当前的浏览器会话仍保持登录状态。可以利用这一点安全地验证配置：启用强制后，在另一个浏览器或无痕/隐私窗口中测试 SSO 登录。如果登录不符合预期，请在你仍然活跃的会话中回滚配置，以免影响其他用户。

#### 应急账号

Langfuse 不支持在已强制的域名上设置例外。某个域名启用 SSO 强制后，不存在可以继续使用邮箱/密码登录的「应急」账号。如果你需要这项功能，请为该 [GitHub 讨论](https://github.com/orgs/langfuse/discussions/14532) 点赞。

#### 如果 IdP 的 email 声明与已验证的 SSO 域名不匹配怎么办？

每个 SSO 域名必须由你的组织独占。不支持共享域名（例如来自分包商或咨询公司的域名）。登录身份还必须匹配你为 SSO 验证过的域名。这项检查用于防止账号被接管。

某些 IdP，尤其是 Azure AD / Entra，会在与已验证域名不同的域名上发出 `email`（例如外部别名与租户 UPN）。对于 Azure AD / Entra，只要该声明是配置的 SSO 域名上的有效地址，Langfuse 就会从 `email` 回退到 `preferred_username` 或 `upn`。如果没有任何声明匹配，登录会被拒绝。

要解决这个问题，请配置 IdP（或验证一个你控制的额外域名），让 Langfuse 使用的声明是你拥有并已为 SSO 验证过的域名上的地址，例如 `user@external.yourdomain.com`，而不是无关的共享域名或外部域名。

[再问一个问题](https://langfuse.com/docs/ask-ai)

### 厂商指南

#### Okta

**第 1 步：在 Okta 中创建 OIDC 应用**

1. 登录 Okta 管理控制台
2. 进入 **应用** > **应用**
3. 点击 **创建应用集成**
4. 选择 **OIDC - OpenID Connect** 作为登录方式
5. 选择 **Web Application** 作为应用类型
6. 点击 **下一步**

**第 2 步：配置应用**

1. 输入 **应用集成名称**（例如「Langfuse」）
2. 把 **登录重定向 URI** 设为：
   `https://<langfuse-url>/api/auth/callback/<domain>.okta`
   示例：`https://cloud.langfuse.com/api/auth/callback/example.com.okta`
3. （可选）按需设置 **登出重定向 URI**
4. （作用域）Langfuse 在身份验证过程中不使用作用域
5. 在 **分配** 下选择如何分配用户
6. 点击 **保存**

**第 3 步：获取凭据**

1. 在应用的 **常规** 标签页中，复制 **客户端 ID** 和 **客户端密钥**
2. 记下你的 Okta **签发者 URL**（例如 `https://example.okta.com`）

**第 4 步：在 Langfuse 中验证域名**

1. 在 Langfuse 中打开 **组织设置 > SSO**
2. 在 **验证域名** 区域，点击 **添加域名** 并输入应使用 Okta 的域名
3. 把 Langfuse 提供的 DNS TXT 记录复制到你的 DNS 提供方
4. 等待 DNS 传播，然后在 Langfuse 中点击 **验证**

**第 5 步：在 Langfuse 中配置 SSO**

1. 在 **组织设置 > SSO** 中，于 **SSO 配置** 区域找到你已验证的域名
2. 点击 **配置 SSO**
3. 选择 **Okta** 作为提供方
4. 复制 Langfuse 显示的回调 URL，并把它加入 Okta 的 **登录重定向 URI** 允许列表
5. 输入 **签发者 URL**、**客户端 ID** 和 **客户端密钥**
6. 保存配置

**第 6 步：分配用户**

1. 在 Okta 中，进入你的 Langfuse 应用的 **分配** 标签页
2. 分配应有权访问 Langfuse 的用户或用户组

##### IdP 发起的 SSO

Langfuse 支持 **IdP 发起的 SSO**（Identity Provider-initiated Single Sign-On），用户可以直接从 Okta 发起 SSO 流程，而不必从 Langfuse 开始。

_IdP 发起的 SSO 身份验证流程示例（Okta）：_

_[视频：IdP 发起的 SSO 身份验证流程](https://static.langfuse.com/docs-videos/idp-initiated-sign-in.mp4)：Okta 终端用户仪表盘（我的应用）。点击 Langfuse 图块：Langfuse 打开 /auth/sso-initiate?provider=okta，显示「正在重定向到你的身份提供方…」，并让已登录用户进入组织页面，无需经过 Langfuse 登录表单。_

要启用 IdP 发起的 SSO，请配置 Okta 将用户重定向到：

```
https://cloud.langfuse.com/auth/sso-initiate?provider=<PROVIDER>
```

- 把 `<PROVIDER>` 替换为你的回调 URL 的最后一部分，例如 `example.com.okta`。
- 在 Okta 的设置中使用 `Redirect to app to initiate login (OIDC Compliant)` 选项。

##### 使用 SCIM 进行用户预配

Okta 不支持在自定义 OIDC 应用上启用 SCIM，因此除了上面的 OIDC 应用之外，你还需要一个专用于 SCIM 预配的**第二个 Okta 应用**。
参见 [Okta SCIM 设置指南](https://langfuse.com/docs/administration/scim-and-org-api#okta)。

## 相关资源

- [SCIM 与 Organization API](https://langfuse.com/docs/administration/scim-and-org-api)：在配置 SSO 后自动化用户预配、角色分配和项目设置
