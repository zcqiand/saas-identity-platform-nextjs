# SaaS 多租戶多應用身份平臺 · Next.js 全棧

[English](README.md) | [简体中文](README.zh-CN.md) | 繁體中文 | [日本語](README.ja.md)

SaaS 多租戶多應用身份平臺的 Next.js 全棧應用（App Router）—— 前端 UI + OAuth 2.0 IdP Route Handlers + PostgreSQL。

本倉為《Next.js 從入門到專案實戰》案例二「SaaS 多租戶多應用身份平臺」（第 35-40 章，另第 41 章測試策略跨倉取材本倉、第 42 章概念收官）的案例倉，書稿程式碼塊掛本倉 source= 錨點（章節對映見下）。

## 快速開始

```bash
npm install        # 安装依赖
npm run gen:shared # shared emit:openapi + 本仓 orval → src/api/endpoints/
npm test           # 全量测试（无 Key / 无 Docker / 无网可跑）
npm run dev        # 本地开发
npm run build      # 生产构建
```

## 功能特性

- **前端**：shadcn-ui（Radix primitive + Tailwind v4）+ AppShell + SidebarNav
- **後端**：OAuth 2.0 IdP Route Handlers（v0.7.x，修 prod lab-nextjs 502）+ `/api/v1/*` CORS middleware
- **DB**：PostgreSQL via Drizzle（node-pg-migrate + sync-db --incremental）
- 作為 lab 家族的 SSO 身份源（lab-management client 白名單）

## 技術棧

| 技術 | 版本 |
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

> 依賴版本與 `version-lock.json` 的 `version_lock` 一致，不引入 lock 外的庫。

## 配套書籍及章節對映

> 同一案例倉後續接入其他書籍時，在此節下新增書籍小節。

### 書一《Next.js 從入門到專案實戰》

- 書稿定位：案例二「SaaS 多租戶多應用身份平臺」，第 35-40 章正文程式碼塊掛本倉 source= 錨點；第 41 章「測試策略」跨倉取材本倉 vitest 體系；第 42 章為概念收官章（無摘碼）
- 書稿繫結 tag：`v0.7.69-20260926`（src/ 與當前 HEAD 一致；正文 source= 錨點檔案均在該 tag 內）

| 章 | 書稿章節 | 主要取材 |
| :--- | :--- | :--- |
| 35 | 案例立項：SaaS 多租戶多應用身份平臺的資料建模 | src/db/schema.ts、scripts/pull-schema.sh |
| 36 | 密碼登入與租戶守衛 | api/v1/auth/login、login-lockout、tenant-guard、require-auth |
| 37 | 成員與角色：租戶內的身份管理 | tenants/[tenantId]/{members,roles}、tenant-switcher |
| 38 | 許可權矩陣與樹形選單：動態選單下發 | roles/[roleId]/menus、tree-table、api/v1/me/menus |
| 39 | OAuth 應用管理：客戶端註冊與訂閱 | admin/clients、tenants/[tenantId]/applications |
| 40 | SSO 授權碼流：令牌簽發與動態選單 | api/v1/oauth/{authorize,token}、oauth-store |
| 41 | 測試策略（跨倉部分） | vitest.config、tests/integration/oauth-authorize |
| 42 | 全棧收官（概念章，無摘碼） | — |

### 書二《Claude Code 從入門到專案實踐》（卷四）

- 書稿定位：xr-know-002，第 34、35、36、37、38、39、40 章正文程式碼塊掛本倉 `source=` 錨點
- 配套版本：`v0.7.69-20260926`（registry 凍結 tag，程式碼以此為準）

| 章 | 章題 | 對應原始檔 |
| :--- | :--- | :--- |
| 34 | 安全基線與許可權管控 | `src/app/layout.tsx` |
| 35 | 團隊規範與自動化執法 | `src/app/tenants/page.tsx` |
| 36 | 契約驅動與 API 協作 | `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` |
| 37 | 演進重構與敏感護欄 | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 38 | 並行開發與子代理流水線 | `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` |
| 39 | 無人值守與批次自動化 | — |
| 40 | CI/CD 門禁與釋出流水線 | `src/app/admin/clients/page.tsx` |

### 書三《Codex 從入門到專案實踐》

- 書稿定位：xr-know-003，第 35、36、37、38、39、40、41 章正文程式碼塊掛本倉 `source=` 錨點
- 配套版本：`v0.7.69-20260926`（registry 凍結 tag，程式碼以此為準）

| 章 | 章題 | 對應原始檔 |
| :--- | :--- | :--- |
| 35 | 第二產品的邊界與約束 | `src/app/login/page.tsx` |
| 36 | 第一個租戶的誕生 | `src/components/tenant-switcher.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 37 | 角色授權的產品化 | `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` |
| 38 | 應用訂閱與自助開通 | `src/app/tenants/[tenantId]/applications/page.tsx` |
| 39 | 平臺治理與批次運維 | — |
| 40 | 定時值守與運營週報 | `src/app/admin/clients/[clientId]/menus/page.tsx` |
| 41 | 釋出節奏與運營覆盤 | `src/app/tenants/[tenantId]/applications/page.tsx` |

### 書四《Pi 從入門到專案實踐》

- 書稿定位：xr-know-017，第 20、21、22、23、24、25、26、27、36 章正文程式碼塊掛本倉 `source=` 錨點
- 配套版本：`v0.7.70-20261004`（registry 凍結 tag，程式碼以此為準）

| 章 | 章題 | 對應原始檔 |
| :--- | :--- | :--- |
| 20 | 勘察 saas 倉 | — |
| 21 | 改契約、生成客戶端 | — |
| 22 | drizzle 模式變更 | — |
| 23 | 服務端實現 | — |
| 24 | react-query 接入 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 25 | 測試與交叉審查防線 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 26 | 部署上線 | — |
| 27 | saas 倉收官 | — |
| 36 | 雙倉覆盤與工作流 | — |

### 書五《OpenCode 從入門到專案實踐》（卷五）

- 書稿定位：xr-know-018，第 34、35、36、37、38、39、40、41、42 章正文程式碼塊掛本倉 `source=` 錨點
- 配套版本：`v0.7.69-20260926`（registry 凍結 tag，程式碼以此為準）

| 章 | 章題 | 對應原始檔 |
| :--- | :--- | :--- |
| 34 | 專案二啟動 | `src/app/layout.tsx` + `src/app/api/v1/oauth/authorize/route.ts` |
| 35 | 租戶管理 | `src/app/tenants/page.tsx` |
| 36 | 認證與登入態 | `src/app/login/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 37 | 角色授權與許可權矩陣 | `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 38 | 並行與協作 | — |
| 39 | 效能與安全加固 | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 40 | 生產部署與可觀測 | — |
| 41 | 三端協同進階 | — |
| 42 | 全書收官 | — |
## 快速連結

- [CLAUDE.md](CLAUDE.md) — 入口、門禁、禁止事項
- [系統架構.md](docs/ARCHITECTURE.md) — 結構 / 邊界 / 資料流 / 決策
- [功能規格.md](docs/functions/function-tree.md) — 功能名稱、描述與驗收標準
- [未來開發計劃](PLAN.md) — 待辦與迭代方向
- [更新日誌](CHANGELOG.md) — 版本變更記錄
