// shared 新 op listSysUsers — GET /api/v1/admin/users 平台级用户模糊搜索
// （批 18 2026-11-05 人裁：「添加成员 = 选择不在成员中的用户」UI 数据源）
//
// 测试形态：mock @/db（drizzle 链式桩，select 带参分发 count/items）+ mock tenant-guard，
// 直调 route GET handler。真库行为断言在 contract-test 仓（live）。
// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTableName, type Table } from "drizzle-orm";
import { NextRequest } from "next/server";
import { sysUser } from "@/db/schema";

const h = vi.hoisted(() => ({
  selectRows: new Map<string, unknown[]>(),
  lastWhere: undefined as unknown,
  lastGuardAuth: undefined as unknown,
  count: 0,
}));

vi.mock("@/db", () => ({
  db: {
    select: (arg?: Record<string, unknown>) => {
      const b: Record<string, unknown> = {};
      let rows: unknown[] = [];
      b.from = (t: unknown) => {
        const name = getTableName(t as Table);
        rows =
          name === "sys_user" && arg?.count !== undefined
            ? [{ count: h.count }]
            : (h.selectRows.get(name) ?? []);
        return b;
      };
      b.where = (w: unknown) => {
        h.lastWhere = w;
        return b;
      };
      b.limit = () => b;
      b.offset = () => b;
      b.orderBy = () => b;
      b.then = (res: (v: unknown) => void, rej: (e: unknown) => void) =>
        Promise.resolve(rows).then(res, rej);
      return b;
    },
  },
}));

vi.mock("@/lib/tenant-guard", () => ({
  verifyPathTenant: vi.fn(async (_t: unknown, auth: unknown) => {
    h.lastGuardAuth = auth;
    return undefined;
  }),
  tenantGuardErrorToNextResponse: () => null,
}));

import { GET } from "@/app/api/v1/admin/users/route";

function makeReq(query = ""): NextRequest {
  return new NextRequest(`http://localhost:5101/api/v1/admin/users${query}`, {
    headers: { authorization: "Bearer tok" },
  });
}

const ROWS = [
  {
    id: "u1",
    username: "carol",
    email: "carol@acme.io",
    mobile: null,
    status: 1,
    createdAt: "t",
    updatedAt: "t",
  },
  {
    id: "u2",
    username: "dave",
    email: "dave@acme.io",
    mobile: null,
    status: 2,
    createdAt: "t",
    updatedAt: "t",
  },
  {
    id: "u3",
    username: "erin",
    email: "erin@acme.io",
    mobile: null,
    status: 0,
    createdAt: "t",
    updatedAt: "t",
  },
];

describe("GET /admin/users listSysUsers（批 18）", () => {
  beforeEach(() => {
    h.selectRows.clear();
    h.selectRows.set("sys_user", ROWS);
    h.lastWhere = undefined;
    h.lastGuardAuth = undefined;
    h.count = ROWS.length;
  });

  it("envelope Page<SysUser>：items status 映射 1/2/0→active/invited/disabled，响应无 password", async () => {
    const res = await GET(makeReq("?query=car&page=0&pageSize=20"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      items: Array<Record<string, unknown>>;
      page: number;
      pageSize: number;
      total: number;
    };
    expect(body.total).toBe(3);
    expect(body.page).toBe(0);
    expect(body.pageSize).toBe(20);
    expect(body.items).toHaveLength(3);
    expect(body.items[0]?.status).toBe("active");
    expect(body.items[1]?.status).toBe("invited");
    expect(body.items[2]?.status).toBe("disabled");
    // 契约 SysUser 无 password 字段——凭据不外泄
    expect(body.items[0]?.password).toBeUndefined();
  });

  it("带 query → where 收到过滤条件；缺省 query → 无 where（列全量）", async () => {
    await GET(makeReq("?query=car"));
    expect(h.lastWhere).toBeDefined();
    await GET(makeReq(""));
    expect(h.lastWhere).toBeUndefined();
  });

  it("平台级守卫：verifyPathTenant(null, authorization)", async () => {
    await GET(makeReq(""));
    expect(h.lastGuardAuth).toBe("Bearer tok");
  });

  it("表名锚：sysUser 真实表名与 mock 分发键一致", () => {
    expect(getTableName(sysUser)).toBe("sys_user");
  });
});
