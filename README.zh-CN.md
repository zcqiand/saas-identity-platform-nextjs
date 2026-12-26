# SaaS 多租户多应用身份平台 · Next.js 全栈

[English](README.md) | 简体中文 | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md)

SaaS 多租户多应用身份平台的 Next.js 全栈应用（App Router）—— 前端 UI + OAuth 2.0 IdP Route Handlers + PostgreSQL。

本仓为《Next.js 从入门到项目实战》案例二「SaaS 多租户多应用身份平台」（第 35-40 章，另第 41 章测试策略跨仓取材本仓、第 42 章概念收官）的案例仓，书稿代码块挂本仓 source= 锚点（章节映射见下）。

## 快速开始

```bash
npm install        # 安装依赖
npm run gen:shared # shared emit:openapi + 本仓 orval → src/api/endpoints/
npm test           # 全量测试（无 Key / 无 Docker / 无网可跑）
npm run dev        # 本地开发
npm run build      # 生产构建
```

## 功能特性

- **前端**：shadcn-ui（Radix primitive + Tailwind v4）+ AppShell + SidebarNav
- **后端**：OAuth 2.0 IdP Route Handlers（v0.7.x，修 prod lab-nextjs 502）+ `/api/v1/*` CORS middleware
- **DB**：PostgreSQL via Drizzle（node-pg-migrate + sync-db --incremental）
- 作为 lab 家族的 SSO 身份源（lab-management client 白名单）

## 技术栈

| 技术 | 版本 |
| :--- | :--- |
| Next.js | ^15.1.0 |
| React | ^19.0.0 |
| Drizzle ORM | ^0.36.4 |
| postgres / pg | ^3.4.5 / ^8.23.0 |
| node-pg-migrate | ^7.6.1 |
| jose | ^5.10.0 |
| orval（axios client） | ^7.5.0 |
| TypeScript | ^5.7.0 |
| Vitest | ^2.1.0 |

> 依赖版本与 `version-lock.json` 的 `version_lock` 一致，不引入 lock 外的库。

## 配套书籍及章节映射

> 同一案例仓后续接入其他书籍时，在此节下新增书籍小节。

### 书一《Next.js 从入门到项目实战》

- 书稿定位：案例二「SaaS 多租户多应用身份平台」，第 35-40 章正文代码块挂本仓 source= 锚点；第 41 章「测试策略」跨仓取材本仓 vitest 体系；第 42 章为概念收官章（无摘码）
- 书稿绑定 tag：`v0.7.69-20260926`（src/ 与当前 HEAD 一致；正文 source= 锚点文件均在该 tag 内）

| 章 | 书稿章节 | 主要取材 |
| :--- | :--- | :--- |
| 35 | 案例立项：SaaS 多租户多应用身份平台的数据建模 | src/db/schema.ts、scripts/pull-schema.sh |
| 36 | 密码登录与租户守卫 | api/v1/auth/login、login-lockout、tenant-guard、require-auth |
| 37 | 成员与角色：租户内的身份管理 | tenants/[tenantId]/{members,roles}、tenant-switcher |
| 38 | 权限矩阵与树形菜单：动态菜单下发 | roles/[roleId]/menus、tree-table、api/v1/me/menus |
| 39 | OAuth 应用管理：客户端注册与订阅 | admin/clients、tenants/[tenantId]/applications |
| 40 | SSO 授权码流：令牌签发与动态菜单 | api/v1/oauth/{authorize,token}、oauth-store |
| 41 | 测试策略（跨仓部分） | vitest.config、tests/integration/oauth-authorize |
| 42 | 全栈收官（概念章，无摘码） | — |

### 书二《Claude Code 从入门到项目实践》（卷四）

- 书稿定位：xr-know-002，第 34、35、36、37、38、39、40 章正文代码块挂本仓 `source=` 锚点
- 配套版本：`v0.7.69-20260926`（registry 冻结 tag，代码以此为准）

| 章 | 章题 | 对应源文件 |
| :--- | :--- | :--- |
| 34 | 安全基线与权限管控 | `src/app/layout.tsx` |
| 35 | 团队规范与自动化执法 | `src/app/tenants/page.tsx` |
| 36 | 契约驱动与 API 协作 | `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` |
| 37 | 演进重构与敏感护栏 | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 38 | 并行开发与子代理流水线 | `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` |
| 39 | 无人值守与批量自动化 | — |
| 40 | CI/CD 门禁与发布流水线 | `src/app/admin/clients/page.tsx` |

### 书三《Codex 从入门到项目实践》

- 书稿定位：xr-know-003，第 35、36、37、38、39、40、41 章正文代码块挂本仓 `source=` 锚点
- 配套版本：`v0.7.69-20260926`（registry 冻结 tag，代码以此为准）

| 章 | 章题 | 对应源文件 |
| :--- | :--- | :--- |
| 35 | 第二产品的边界与约束 | `src/app/login/page.tsx` |
| 36 | 第一个租户的诞生 | `src/components/tenant-switcher.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 37 | 角色授权的产品化 | `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` |
| 38 | 应用订阅与自助开通 | `src/app/tenants/[tenantId]/applications/page.tsx` |
| 39 | 平台治理与批量运维 | — |
| 40 | 定时值守与运营周报 | `src/app/admin/clients/[clientId]/menus/page.tsx` |
| 41 | 发布节奏与运营复盘 | `src/app/tenants/[tenantId]/applications/page.tsx` |

### 书四《Pi 从入门到项目实践》

- 书稿定位：xr-know-017，第 20、21、22、23、24、25、26、27、36 章正文代码块挂本仓 `source=` 锚点
- 配套版本：`v0.7.70-20261004`（registry 冻结 tag，代码以此为准）

| 章 | 章题 | 对应源文件 |
| :--- | :--- | :--- |
| 20 | 勘察 saas 仓 | — |
| 21 | 改契约、生成客户端 | — |
| 22 | drizzle 模式变更 | — |
| 23 | 服务端实现 | — |
| 24 | react-query 接入 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 25 | 测试与交叉审查防线 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 26 | 部署上线 | — |
| 27 | saas 仓收官 | — |
| 36 | 双仓复盘与工作流 | — |

### 书五《OpenCode 从入门到项目实践》（卷五）

- 书稿定位：xr-know-018，第 34、35、36、37、38、39、40、41、42 章正文代码块挂本仓 `source=` 锚点
- 配套版本：`v0.7.69-20260926`（registry 冻结 tag，代码以此为准）

| 章 | 章题 | 对应源文件 |
| :--- | :--- | :--- |
| 34 | 项目二启动 | `src/app/layout.tsx` + `src/app/api/v1/oauth/authorize/route.ts` |
| 35 | 租户管理 | `src/app/tenants/page.tsx` |
| 36 | 认证与登录态 | `src/app/login/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 37 | 角色授权与权限矩阵 | `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 38 | 并行与协作 | — |
| 39 | 性能与安全加固 | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 40 | 生产部署与可观测 | — |
| 41 | 三端协同进阶 | — |
| 42 | 全书收官 | — |

### 书六《Grok Build 从入门到项目实践》（卷一—卷二—卷三—卷四—卷五）

- 书稿定位：xr-know-034，第 1、2、3、4、5、6、7、8、9、10、11、12、13、14、15、16、17、18、19、20、21、22、23、24、25、26、27、28、29、30、31、32 章正文代码块挂本仓 `source=` 锚点
- 配套版本：`v0.7.80-20261215`（registry 冻结 tag，代码以此为准）

| 章 | 章题 | 对应源文件 |
| :--- | :--- | :--- |
| 1 | Grok Build 是什么：AI 编码智能体与换牌血统 | — |
| 2 | 安装与首次运行：Agents Window 与 grok CLI | — |
| 3 | 界面与核心概念全景 | — |
| 4 | 第一次对话到第一次代码修改 | — |
| 5 | Grok Build vs Cursor vs Claude Code：同源与差异 | — |
| 6 | 模型与订阅：grok-code-fast-1 与定价档位 | — |
| 7 | Plan Mode：先问后做的计划式开发 | — |
| 8 | Agent 模式：自主多步任务执行 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 9 | Ask/Debug/Design/Max：四模式分工 | — |
| 10 | Tab 补全与 Side chats：行级效率 | — |
| 11 | Terminal 工具与命令执行 | — |
| 12 | Browser 与 Search：让智能体看网页 | — |
| 13 | Canvases 与 Worktrees：草稿与并行分支 | — |
| 14 | Rules：项目规范注入 | `src/app/tenants/page.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` + `src/app/admin/users/page.tsx` + `src/app/layout.tsx` |
| 15 | Skills 与 Plugins：能力包机制 | — |
| 16 | Hooks：流程自动化挂点 | — |
| 17 | MCP：外部工具协议接入 | — |
| 18 | Subagents：子智能体编排 | — |
| 19 | Extensions 与生态 | — |
| 20 | Find Issues：逐行审查与拦截 | `src/app/tenants/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/api/v1/me/route.ts` + `src/app/api/v1/oauth/authorize/route.ts` + `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 21 | Multi-agent：多臂并行开发 | `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/tenants/[tenantId]/applications/page.tsx` + `src/app/admin/clients/[clientId]/menus/page.tsx` |
| 22 | Background Agents：后台长任务 | — |
| 23 | Cloud Agents：云端执行 | — |
| 24 | headless：grok CLI 脚本化与 CI 集成 | — |
| 25 | Agent Client Protocol 与外部集成 | — |
| 26 | 企业控制：SSO/SCIM/Privacy Mode 与安全 | — |
| 27 | 实战一（saas 案例）：从需求到功能上线 | `src/app/admin/clients/[clientId]/menus/page.tsx` + `src/app/layout.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` |
| 28 | 实战二（lab 案例）：存量项目重构 | — |
| 29 | 实战三：测试与修 bug 工作流 | `src/app/api/v1/me/route.ts` + `src/components/tenant-switcher.tsx` + `src/components/user-menu.tsx` |
| 30 | 实战四：Cursor 项目迁移到 Grok Build | `src/app/tenants/page.tsx` + `src/app/layout.tsx` |
| 31 | 团队协作与规范化落地 | `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/layout.tsx` |
| 32 | 时效对冲：文档快照与版本维护策略 | — |

### 书七《Antigravity 从入门到项目实践》（卷一—卷二—卷三—卷四）

- 书稿定位：xr-know-033，第 1、2、3、4、5、6、7、8、9、10、11、12、13、14、15、16、17、18、19、20 章正文按冻结 tag 实录引用本仓（正文摘码不挂 `source=` 锚点）
- 配套版本：`v0.7.80-20261215`（registry 冻结 tag，代码以此为准）

| 章 | 章题 | 对应源文件 |
| :--- | :--- | :--- |
| 1 | Antigravity 是什么：从补全工具到 agent 平台 | — |
| 2 | 装好并登进去：安装、认证与环境工程第一课 | — |
| 3 | 第一个 agent 任务：从提示词到验收回执 | — |
| 4 | 双入口地图：CLI 与 IDE 扩展怎么分工 | — |
| 5 | Projects 与工作区：agent 的边界与权限 | — |
| 6 | 会话管理：执行模式与权限预设 | — |
| 7 | 看 agent 干活：artifact 回看与 diff 审查链 | `src/app/tenants/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 8 | 终端沙箱与命令安全 | — |
| 9 | 上下文工程：rules、@引用与知识供给 | — |
| 10 | 多 agent 协作：swarms 拆解大任务 | — |
| 11 | 验收工作流：IDE Review 与 CLI /diff 双路径 | — |
| 12 | agy CLI 全解：工程师的主力执行面 | — |
| 13 | CLI 执行模式与 diff 审查 | — |
| 14 | IDE 扩展：把 agent 装进主力编辑器 | — |
| 15 | 自动化雏形：CLI 脚本化与批处理 | — |
| 16 | 贯穿项目选型：什么样的项目值得打穿双入口 | — |
| 17 | 项目骨架：合约先行的任务拆解 | `src/app/api/v1/me/route.ts` + `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/layout.tsx` |
| 18 | 命令行实现：CLI 内核心功能开发 | `src/app/api/v1/me/route.ts` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/layout.tsx` |
| 19 | 回归与自动化对账：CLI 脚本化巡检 | `src/app/api/v1/me/route.ts` + `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/layout.tsx` |
| 20 | 项目收束：从开发到交付的双表面工程链复盘 | `src/app/api/v1/me/route.ts` + `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/layout.tsx` |
## 快速链接

- [CLAUDE.md](CLAUDE.md) — 入口、门禁、禁止事项
- [系统架构.md](docs/ARCHITECTURE.md) — 结构 / 边界 / 数据流 / 决策
- [功能规格.md](docs/functions/function-tree.md) — 功能名称、描述与验收标准
- [未来开发计划](PLAN.md) — 待办与迭代方向
- [更新日志](CHANGELOG.md) — 版本变更记录
