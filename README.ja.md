# SaaS マルチテナント・マルチアプリ ID プラットフォーム · Next.js フルスタック

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | 日本語

SaaS マルチテナント・マルチアプリ ID プラットフォームの Next.js フルスタックアプリケーション（App Router）—— フロントエンド UI + OAuth 2.0 IdP Route Handlers + PostgreSQL。

本リポジトリは『Next.js 基礎から実プロジェクトまで』のケーススタディ2「SaaS マルチテナント・マルチアプリ ID プラットフォーム」（第35-40章、第41章「テスト戦略」は複数リポジトリにまたがり本リポジトリを取り上げ、第42章は概念の総まとめ）のケーススタディリポジトリであり、書籍コードブロックは本リポジトリの source= アンカーに紐付きます（章マッピングは下記参照）。

## クイックスタート

```bash
npm install        # 依存関係のインストール
npm run gen:shared # shared emit:openapi + 本リポジトリの orval → src/api/endpoints/
npm test           # 全量テスト（キーなし / Docker なし / ネットワークなしで実行可）
npm run dev        # ローカル開発
npm run build      # 本番ビルド
```

## 機能特性

- **フロントエンド**: shadcn-ui（Radix primitive + Tailwind v4）+ AppShell + SidebarNav
- **バックエンド**: OAuth 2.0 IdP Route Handlers（v0.7.x、本番 lab-nextjs の 502 を修正）+ `/api/v1/*` CORS middleware
- **DB**: PostgreSQL via Drizzle（node-pg-migrate + sync-db --incremental）
- lab ファミリーの SSO ID ソースとして機能（lab-management client のホワイトリスト）

## 技術スタック

| 技術 | バージョン |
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

> 依存バージョンは `version-lock.json` の `version_lock` と一致させ、lock 外のライブラリは導入しません。

## 関連書籍と章マッピング

> 同一ケーススタディリポジトリに他の書籍を後から紐付ける場合は、この節の下に書籍小節を追加します。

### 書一『Next.js 基礎から実プロジェクトまで』

- 書籍の位置づけ: ケーススタディ2「SaaS マルチテナント・マルチアプリ ID プラットフォーム」。第35-40章の本文コードブロックは本リポジトリの source= アンカーに紐付け。第41章「テスト戦略」は複数リポジトリにまたがり本リポジトリの vitest 体系を取り上げ、第42章は概念の総まとめ章です（コード抜粋なし）
- 書籍バインドタグ: `v0.7.69-20260926`（src/ は現在の HEAD と一致。本文の source= アンカーファイルはすべてこのタグ内に含まれます）

| 章 | 書籍の章題 | 主な取り込み箇所 |
| :--- | :--- | :--- |
| 35 | ケーススタディ起動: SaaS マルチテナント・マルチアプリ ID プラットフォームのデータモデリング | src/db/schema.ts、scripts/pull-schema.sh |
| 36 | パスワードログインとテナントガード | api/v1/auth/login、login-lockout、tenant-guard、require-auth |
| 37 | メンバーとロール: テナント内の ID 管理 | tenants/[tenantId]/{members,roles}、tenant-switcher |
| 38 | 権限マトリクスとツリーメニュー: 動的メニューの配信 | roles/[roleId]/menus、tree-table、api/v1/me/menus |
| 39 | OAuth アプリ管理: クライアント登録とサブスクリプション | admin/clients、tenants/[tenantId]/applications |
| 40 | SSO 認可コードフロー: トークン発行と動的メニュー | api/v1/oauth/{authorize,token}、oauth-store |
| 41 | テスト戦略（リポジトリ横断パート） | vitest.config、tests/integration/oauth-authorize |
| 42 | フルスタック総まとめ（概念章、コード抜粋なし） | — |

### 書二『Claude Code 基礎から実プロジェクトまで』（巻四）

- 書籍の位置づけ: xr-know-002。第34・35・36・37・38・39・40章の本文コードブロックは本リポジトリの `source=` アンカーに紐付け
- 対応バージョン: `v0.7.69-20260926`（registry 凍結タグ。コードはこれを基準とします）

| 章 | 章題 | 対応ソースファイル |
| :--- | :--- | :--- |
| 34 | セキュリティベースラインと権限コントロール | `src/app/layout.tsx` |
| 35 | チーム規約と自動執行 | `src/app/tenants/page.tsx` |
| 36 | 契約駆動と API 協業 | `src/app/tenants/[tenantId]/members/page.tsx` + `src/app/tenants/[tenantId]/roles/page.tsx` |
| 37 | 進化的リファクタリングとセンシティブ領域のガードレール | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 38 | 並列開発とサブエージェントパイプライン | `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` |
| 39 | 無人実行とバッチ自動化 | — |
| 40 | CI/CD ゲートとリリースパイプライン | `src/app/admin/clients/page.tsx` |

### 書三『Codex 基礎から実プロジェクトまで』

- 書籍の位置づけ: xr-know-003。第35・36・37・38・39・40・41章の本文コードブロックは本リポジトリの `source=` アンカーに紐付け
- 対応バージョン: `v0.7.69-20260926`（registry 凍結タグ。コードはこれを基準とします）

| 章 | 章題 | 対応ソースファイル |
| :--- | :--- | :--- |
| 35 | 第二プロダクトの境界と制約 | `src/app/login/page.tsx` |
| 36 | 最初のテナントの誕生 | `src/components/tenant-switcher.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 37 | ロール認可のプロダクト化 | `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` |
| 38 | アプリ契約とセルフサービス開通 | `src/app/tenants/[tenantId]/applications/page.tsx` |
| 39 | プラットフォームガバナンスと一括運用 | — |
| 40 | 定時監視と運用週報 | `src/app/admin/clients/[clientId]/menus/page.tsx` |
| 41 | リリースリズムと運用のふりかえり | `src/app/tenants/[tenantId]/applications/page.tsx` |

### 書四『Pi 基礎から実プロジェクトまで』

- 書籍の位置づけ: xr-know-017。第20・21・22・23・24・25・26・27・36章の本文コードブロックは本リポジトリの `source=` アンカーに紐付け
- 対応バージョン: `v0.7.70-20261004`（registry 凍結タグ。コードはこれを基準とします）

| 章 | 章題 | 対応ソースファイル |
| :--- | :--- | :--- |
| 20 | saas リポジトリの踏査 | — |
| 21 | 契約変更とクライアント生成 | — |
| 22 | drizzle スキーマ変更 | — |
| 23 | サーバー側の実装 | — |
| 24 | react-query の接続 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 25 | テストとクロスレビューの防衛線 | `src/app/tenants/[tenantId]/members/page.tsx` |
| 26 | デプロイと本番リリース | — |
| 27 | saas リポジトリの総まとめ | — |
| 36 | 双リポジトリのふりかえりとワークフロー | — |

### 書五『OpenCode 基礎から実プロジェクトまで』（巻五）

- 書籍の位置づけ: xr-know-018。第34・35・36・37・38・39・40・41・42章の本文コードブロックは本リポジトリの `source=` アンカーに紐付け
- 対応バージョン: `v0.7.69-20260926`（registry 凍結タグ。コードはこれを基準とします）

| 章 | 章題 | 対応ソースファイル |
| :--- | :--- | :--- |
| 34 | プロジェクト2の開始 | `src/app/layout.tsx` + `src/app/api/v1/oauth/authorize/route.ts` |
| 35 | テナント管理 | `src/app/tenants/page.tsx` |
| 36 | 認証とログイン状態 | `src/app/login/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` + `src/components/app/app-shell.tsx` + `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 37 | ロール認可と権限マトリクス | `src/app/tenants/[tenantId]/roles/page.tsx` + `src/app/tenants/[tenantId]/roles/[roleId]/menus/page.tsx` + `src/app/tenants/[tenantId]/members/page.tsx` |
| 38 | 並列と協業 | — |
| 39 | 性能とセキュリティの強化 | `src/app/api/v1/oauth/token/route.ts` + `src/lib/jwt.ts` + `src/lib/oauth-store.ts` |
| 40 | 本番デプロイとオブザーバビリティ | — |
| 41 | 三クライアント連携の発展 | — |
| 42 | 全書の総まとめ | — |
## クイックリンク

- [CLAUDE.md](CLAUDE.md) — エントリポイント、ゲート、禁止事項
- [システムアーキテクチャ](docs/ARCHITECTURE.md) — 構造 / 境界 / データフロー / 意思決定
- [機能仕様](docs/functions/function-tree.md) — 機能名・説明・受け入れ基準
- [今後の開発計画](PLAN.md) — TODO と反復の方向性
- [更新履歴](CHANGELOG.md) — バージョン変更履歴
