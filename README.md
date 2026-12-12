# SaaS Multi-Tenant Multi-App Identity Platform · Next.js Full-Stack

English | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | [日本語](README.ja.md)

The Next.js full-stack application (App Router) of the SaaS Multi-Tenant Multi-App Identity Platform — frontend UI + OAuth 2.0 IdP Route Handlers + PostgreSQL.

This repository is the case-study repo for Case 2 "SaaS Multi-Tenant Multi-App Identity Platform" (Chapters 35-40; Chapter 41 "Testing Strategy" draws on this repo across repositories, and Chapter 42 closes the conceptual arc) of "Next.js: From Basics to Real-World Projects". The book's code blocks carry source= anchors to this repo (see the chapter mapping below).

## Quick Start

```bash
npm install        # Install dependencies
npm run gen:shared # shared emit:openapi + this repo's orval → src/api/endpoints/
npm test           # Full test suite (runs without keys / Docker / network)
npm run dev        # Local development
npm run build      # Production build
```

## Features

- **Frontend**: shadcn-ui (Radix primitives + Tailwind v4) + AppShell + SidebarNav
- **Backend**: OAuth 2.0 IdP Route Handlers (v0.7.x, fixes prod lab-nextjs 502) + `/api/v1/*` CORS middleware
- **DB**: PostgreSQL via Drizzle (node-pg-migrate + sync-db --incremental)
- Serves as the SSO identity source for the lab family (lab-management client whitelist)

## Tech Stack

| Technology | Version |
| :--- | :--- |
| Next.js | ^15.1.0 |
| React | ^19.0.0 |
| Drizzle ORM | ^0.36.4 |
| postgres / pg | ^3.4.5 / ^8.23.0 |
| node-pg-migrate | ^7.6.1 |
| jose | ^5.10.0 |
| orval (axios client) | ^7.5.0 |
| TypeScript | ^5.7.0 |
| Vitest | ^2.1.0 |

> Dependency versions match the `version_lock` in `version-lock.json`; no libraries outside the lock are introduced.

## Companion Books and Chapter Mapping

> When other books are later linked to this case-study repo, add a new book subsection under this section.

### Book 1: "Next.js: From Basics to Real-World Projects"

- Book positioning: Case 2 "SaaS Multi-Tenant Multi-App Identity Platform"; code blocks in Chapters 35-40 carry source= anchors to this repo; Chapter 41 "Testing Strategy" draws on this repo's vitest setup across repositories; Chapter 42 is the conceptual closing chapter (no code excerpts)
- Book binding tag: `v0.7.69-20260926` (src/ matches current HEAD; all source= anchor files in the book are within this tag)

| Chapter | Book Chapter | Main Material |
| :--- | :--- | :--- |
| 35 | Case kickoff: data modeling for the SaaS multi-tenant multi-app identity platform | src/db/schema.ts, scripts/pull-schema.sh |
| 36 | Password login and tenant guards | api/v1/auth/login, login-lockout, tenant-guard, require-auth |
| 37 | Members and roles: identity management within a tenant | tenants/[tenantId]/{members,roles}, tenant-switcher |
| 38 | Permission matrix and tree menu: dynamic menu delivery | roles/[roleId]/menus, tree-table, api/v1/me/menus |
| 39 | OAuth app management: client registration and subscription | admin/clients, tenants/[tenantId]/applications |
| 40 | SSO authorization code flow: token issuance and dynamic menus | api/v1/oauth/{authorize,token}, oauth-store |
| 41 | Testing strategy (cross-repo part) | vitest.config, tests/integration/oauth-authorize |
| 42 | Full-stack wrap-up (concept chapter, no code excerpts) | — |

### Book 2: "Claude Code: From Basics to Real-World Projects" (Volume IV)

- Book positioning: xr-know-002; code blocks in Chapters 34, 35, 36, 37, 38, 39, 40 carry `source=` anchors to this repo
- Companion version: `v0.7.69-20260926` (registry-frozen tag; code follows it as the baseline)

| Chapter | Chapter Title | Source Files |
| :--- | :--- | :--- |
| 34 | Security baseline and permission controls | `src/app/layout.tsx` |
| 35 | Team conventions and automated enforcement | `src/app/tenants/page.tsx` |
| 36 | Contract-driven development and API collaboration | `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` |
| 37 | Evolutionary refactoring and guardrails for sensitive areas | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 38 | Parallel development and subagent pipelines | `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` |
| 39 | Unattended operation and batch automation | — |
| 40 | CI/CD gates and release pipelines | `src/app/admin/clients/page.tsx` |

### Book 3: "Codex: From Basics to Real-World Projects"

- Book positioning: xr-know-003; code blocks in Chapters 35, 36, 37, 38, 39, 40, 41 carry `source=` anchors to this repo
- Companion version: `v0.7.69-20260926` (registry-frozen tag; code follows it as the baseline)

| Chapter | Chapter Title | Source Files |
| :--- | :--- | :--- |
| 35 | Boundaries and constraints of the second product | `src/app/login/page.tsx` |
| 36 | The birth of the first tenant | `src/components/tenant-switcher.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 37 | Productizing role authorization | `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` |
| 38 | App subscription and self-service provisioning | `src/app/tenants/[tenantId]/applications/page.tsx` |
| 39 | Platform governance and batch operations | — |
| 40 | Scheduled watchkeeping and weekly ops reports | `src/app/admin/clients/[clientId]/menus/page.tsx` |
| 41 | Release cadence and ops retrospectives | `src/app/tenants/[tenantId]/applications/page.tsx` |

### Book 4: "Pi: From Basics to Real-World Projects"

- Book positioning: xr-know-017; code blocks in Chapters 20, 21, 22, 23, 24, 25, 26, 27, 36 carry `source=` anchors to this repo
- Companion version: `v0.7.70-20261004` (registry-frozen tag; code follows it as the baseline)

| Chapter | Chapter Title | Source Files |
| :--- | :--- | :--- |
| 20 | Surveying the saas repo | — |
| 21 | Changing the contract and generating the client | — |
| 22 | Drizzle schema changes | — |
| 23 | Server-side implementation | — |
| 24 | Integrating react-query | `src/app/tenants/[tenantId]/members/page.tsx` |
| 25 | Testing and cross-review defense lines | `src/app/tenants/[tenantId]/members/page.tsx` |
| 26 | Deployment and go-live | — |
| 27 | Wrapping up the saas repo | — |
| 36 | Two-repo retrospective and workflows | — |

### Book 5: "OpenCode: From Basics to Real-World Projects" (Volume V)

- Book positioning: xr-know-018; code blocks in Chapters 34, 35, 36, 37, 38, 39, 40, 41, 42 carry `source=` anchors to this repo
- Companion version: `v0.7.69-20260926` (registry-frozen tag; code follows it as the baseline)

| Chapter | Chapter Title | Source Files |
| :--- | :--- | :--- |
| 34 | Project 2 kickoff | `src/app/layout.tsx` + `src/app/api/v1/oauth/authorize/route.ts` |
| 35 | Tenant management | `src/app/tenants/page.tsx` |
| 36 | Authentication and login state | `src/app/login/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 37 | Role authorization and permission matrix | `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 38 | Parallelism and collaboration | — |
| 39 | Performance and security hardening | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 40 | Production deployment and observability | — |
| 41 | Advanced cross-client coordination | — |
| 42 | Book wrap-up | — |
## Quick Links

- [CLAUDE.md](CLAUDE.md) — Entry point, gates, and prohibited actions
- [Architecture](docs/ARCHITECTURE.md) — Structure / Boundaries / Data Flow / Decisions
- [Function Spec](docs/functions/function-tree.md) — Feature names, descriptions, and acceptance criteria
- [Future Development Plan](PLAN.md) — TODOs and iteration roadmap
- [Changelog](CHANGELOG.md) — Version change history
