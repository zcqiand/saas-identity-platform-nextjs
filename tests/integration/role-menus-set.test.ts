// M00.F04.I03 — PUT .../roles/:roleId/menus 无效 menuId → 400（2026-12-08 人裁②）
//
// 现象：menuIds 形状合法（UUID）但 sys_menu 无此行时，直插 sys_role_menu 撞
// FK 23503 → 裸 500。springboot GlobalExceptionHandler 已把约束冲突统一 400，
// nextjs 是四后端孤例。
// 人裁（2026-12-08，A 案）：PUT 前显式校验 sys_menu 存在性，缺失项 →
// 400 MENU_NOT_FOUND；CT 同批补 live 断言（硬规则 §2）。
//
// 测试形态：mock @/db（drizzle 链式桩按表名分发）+ mock tenant-guard，直调 route PUT handler。
// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTableName, type Table } from "drizzle-orm";
import { NextRequest } from "next/server";

const h = vi.hoisted(() => ({
  selectRows: new Map<string, unknown[]>(),
  inserted: [] as Record<string, unknown>[],
  deleted: 0,
}));

function makeBuilder() {
  const b: Record<string, unknown> = {};
  b.from = (t: unknown) => {
    b._rows = h.selectRows.get(getTableName(t as Table)) ?? [];
    return b;
  };
  b.where = () => b;
  b.limit = () => b;
  b.offset = () => b;
  b.orderBy = () => b;
  b.then = (res: (v: unknown) => void, rej: (v: unknown) => void) =>
    Promise.resolve(b._rows).then(res, rej);
  return b;
}

vi.mock("@/db", () => ({
  db: {
    select: () => makeBuilder(),
    insert: (t: unknown) => {
      const b: Record<string, unknown> = {};
      b.values = (v: Record<string, unknown>) => {
        h.inserted.push({ table: getTableName(t as Table), rows: v });
        return b;
      };
      b.onConflictDoNothing = () => b;
      b.then = (res: (v: unknown) => void) => Promise.resolve([]).then(res);
      return b;
    },
    delete: () => {
      const b: Record<string, unknown> = {};
      b.where = () => {
        h.deleted += 1;
        return b;
      };
      b.then = (res: (v: unknown) => void) => Promise.resolve([]).then(res);
      return b;
    },
    transaction: async (cb: (tx: unknown) => Promise<void>) => {
      // tx 与 db 同构（select 桩共用 selectRows；写桩继续记账）
      const tx = {
        select: () => makeBuilder(),
        insert: () => {
          const b: Record<string, unknown> = {};
          b.values = () => b;
          b.onConflictDoNothing = () => b;
          return b;
        },
        delete: () => {
          const b: Record<string, unknown> = {};
          b.where = () => b;
          return b;
        },
      };
      return await cb(tx);
    },
  },
}));

vi.mock("@/lib/tenant-guard", () => ({
  verifyPathTenant: vi.fn(async () => undefined),
  tenantGuardErrorToNextResponse: () => null,
}));

import { PUT } from "@/app/api/v1/tenants/[tenantId]/roles/[roleId]/menus/route";

const TENANT_ID = "00000000-0000-0000-0000-000000000001";
const ROLE_ID = "00000000-0000-0000-0000-a00000000001";
const MENU_EXISTING = "00000000-0000-0000-0000-910000000001";
const MENU_MISSING = "00000000-0000-0000-0000-9ffffffffff9";

function makeReq(menuIds: string[]): NextRequest {
  return new NextRequest(
    `http://localhost:5101/api/v1/tenants/${TENANT_ID}/roles/${ROLE_ID}/menus`,
    {
      method: "PUT",
      body: JSON.stringify({ menuIds }),
      headers: { "content-type": "application/json" },
    },
  );
}

describe("M00.F04.I03 setSysRoleMenus 无效 menuId → 400（人裁②）", () => {
  beforeEach(() => {
    h.selectRows.clear();
    h.inserted.length = 0;
    h.deleted = 0;
    h.selectRows.set("sys_role", [{ id: ROLE_ID }]);
  });

  it("M00.F04.I03 menuIds 含 sys_menu 不存在的 UUID → 400 MENU_NOT_FOUND，不落任何写", async () => {
    h.selectRows.set("sys_menu", [{ id: MENU_EXISTING }]);
    const res = await PUT(makeReq([MENU_EXISTING, MENU_MISSING]), {
      params: Promise.resolve({ tenantId: TENANT_ID, roleId: ROLE_ID }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { code: string; message: string };
    expect(body.code).toBe("MENU_NOT_FOUND");
    expect(body.message).toContain(MENU_MISSING);
    expect(h.inserted).toHaveLength(0); // 校验失败不得触达写路径
    expect(h.deleted).toBe(0);
  });

  it("M00.F04.I03 全部 menuIds 均存在 → 200，事务差量写照常", async () => {
    h.selectRows.set("sys_menu", [{ id: MENU_EXISTING }]);
    const res = await PUT(makeReq([MENU_EXISTING]), {
      params: Promise.resolve({ tenantId: TENANT_ID, roleId: ROLE_ID }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { menuIds: string[] };
    expect(body.menuIds).toEqual([MENU_EXISTING]);
  });

  it("M00.F04.I03 空 menuIds（清空授权）→ 200，不触发存在性校验", async () => {
    const res = await PUT(makeReq([]), {
      params: Promise.resolve({ tenantId: TENANT_ID, roleId: ROLE_ID }),
    });
    expect(res.status).toBe(200);
    expect((await res.json()).menuIds).toEqual([]);
  });
});
