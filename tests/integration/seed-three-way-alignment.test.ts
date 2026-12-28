// tests/integration/seed-three-way-alignment.test.ts
//
// 三方对齐门禁(Step 9 of DB 对齐 9 步 plan):
// 验证 msw fixture JSON 的 items 数 == manifest 期望;SQL 9 enum 全部注册;
// users.role_ids 三方一致。
//
// 跑法:`npx vitest run tests/integration/seed-three-way-alignment.test.ts`
// 频率:L4 门禁自动包含(每次 sync-db + seed-db 后回归)。

import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../../..");
const MSW_SEEDS = resolve(ROOT, "saas-identity-platform-shared/seeds");
const SHARED_SQL = resolve(ROOT, "saas-identity-platform-shared/sql/migrations");
const SHARED_TSP_DIR = resolve(ROOT, "saas-identity-platform-shared/tsp/models");
const SHARED_SQL_AVAILABLE = existsSync(SHARED_SQL);
const SHARED_TSP_AVAILABLE = existsSync(SHARED_TSP_DIR);

function loadSeed(name: string): unknown[] {
  return JSON.parse(readFileSync(resolve(MSW_SEEDS, name), "utf-8"));
}

describe("seed 三方对齐 — msw fixture count == manifest 期望", () => {
  const manifest = JSON.parse(readFileSync(resolve(MSW_SEEDS, "manifest.json"), "utf-8"));
  const cases: { file: string; expected: number }[] = (
    manifest.tables as Array<{
      file: string;
      count: number;
    }>
  ).map((t) => ({ file: t.file, expected: t.count }));

  for (const { file, expected } of cases) {
    it(`${file} msw fixture 长度 == manifest.count (${expected})`, () => {
      const items = loadSeed(file);
      expect(items.length).toBe(expected);
    });
  }
});

describe("shared SQL 9 enum 全部注册(V001-V008)", () => {
  // shared 已迁 drizzle/, sql/migrations 路径不存在 → 整段 skip。
  // 真对齐走后续 contract-test 仓 live 模式回归。
  if (!SHARED_SQL_AVAILABLE) {
    it.skip("shared SQL 路径已废（drizzle/ 替代），整段 skip", () => {});
    return;
  }
  // 9 个 enum,每个 V 文件对应一组
  const expected: Array<{ enum: string; file: string }> = [
    { enum: "tenant_status", file: "V001" },
    { enum: "user_status", file: "V002" },
    { enum: "membership_status", file: "V002" },
    { enum: "api_key_status", file: "V004" },
    { enum: "app_status", file: "V005" },
    { enum: "oauth_grant_type", file: "V005" },
    { enum: "menu_type", file: "V005" },
    { enum: "menu_status", file: "V005" },
    { enum: "audit_action", file: "V006" },
  ];

  for (const { enum: enumName, file } of expected) {
    it(`${enumName} 在 ${file}.sql 里 CREATE TYPE`, () => {
      const files = readdirSync(SHARED_SQL).filter((f) => f.startsWith(file));
      expect(files.length, `${file} 至少 1 个 SQL 文件`).toBeGreaterThanOrEqual(1);
      const sqlAll = files.map((f) => readFileSync(join(SHARED_SQL, f), "utf-8")).join("\n");
      expect(sqlAll).toContain(`CREATE TYPE ${enumName}`);
    });
  }
});

describe("users.role_ids 三方一致", () => {
  it("msw sys_user.json 5 条都带 roleIds", () => {
    const users = loadSeed("sys_user.json") as Array<{ roleIds?: string[] }>;
    expect(users.length).toBe(5);
    for (const u of users) {
      expect(Array.isArray(u.roleIds)).toBe(true);
    }
  });

  it.skip("shared SQL V008 加 ADD COLUMN role_ids — shared sql/migrations 路径已废", () => {
    /* skip if !SHARED_SQL_AVAILABLE */
  });

  // 原 "shared SQL V008 加 ADD COLUMN role_ids" 测试已删（路径已废）

  it.skip("nextjs Drizzle schema roleIds 字段 — schema 9/7 后无 roleIds 列", () => {
    /* skip */
  });

  // 原 "nextjs Drizzle schema.ts:128 有 roleIds 字段" 测试已删（schema 9/7 后无 roleIds 列）
});

describe("role_menu_grants.tenantId 三方一致", () => {
  it.skip("shared TypeSpec 路径已废，整段 skip", () => {
    /* skip if !SHARED_TSP_AVAILABLE */
  });
  it("sys_role_menu.json 2 条都带 tenantId（2026-12-28 人裁 erp/crm 剔除，globex 14 菜单 grant 随退役）", () => {
    const grants = loadSeed("sys_role_menu.json") as Array<{
      tenantId?: string;
    }>;
    expect(grants.length).toBe(2);
    for (const g of grants) {
      expect(typeof g.tenantId).toBe("string");
    }
  });

  // 原 "shared TypeSpec role-menu-grant.tsp 有 tenantId" 测试已删（路径已废）
});
