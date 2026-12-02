// M01.F04.I03 — createTenantUser 重建即复用语义（2026-11-05 人工测试反馈 + 人裁）
//
// 现象：移除成员 carol 后再次添加 carol/carol@acme.io → 500。
// 根因：DELETE 只删 tenant_member（sys_user 全局共享，2026-09-09 pivot 设计），
//       POST 无条件 INSERT sys_user → 撞全局唯一索引 uk_sys_user_username/email → 23505 → 500。
// 人裁方向（2026-11-05）：重建即复用——既有 sys_user 不插新行，直接建 tenant_member 挂上去。
//
// 测试形态：mock @/db（drizzle 链式桩）+ mock tenant-guard，直调 route POST handler。
// 真库四后端行为断言在 contract-test 仓（tenant-members-write 系列，live）。
// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTableName, type Table } from "drizzle-orm";
import { NextRequest } from "next/server";
import { sysUser, tenantMember } from "@/db/schema";

// hoisted 可变状态：select 按表名分发、insert 记录调用
const h = vi.hoisted(() => ({
  selectRows: new Map<string, unknown[]>(),
  insertedUsers: [] as Record<string, unknown>[],
  insertedMembers: [] as Record<string, unknown>[],
  newUserId: "new-user-1",
}));

vi.mock("@/db", () => ({
  db: {
    select: () => {
      const b: Record<string, unknown> = {};
      let rows: unknown[] = [];
      b.from = (t: unknown) => {
        rows = h.selectRows.get(getTableName(t as Table)) ?? [];
        return b;
      };
      b.where = () => b;
      b.limit = () => b;
      b.offset = () => b;
      b.orderBy = () => b;
      b.then = (res: (v: unknown) => void, rej: (e: unknown) => void) =>
        Promise.resolve(rows).then(res, rej);
      return b;
    },
    insert: (t: unknown) => {
      const b: Record<string, unknown> = {};
      b.values = (v: Record<string, unknown>) => {
        const name = getTableName(t as Table);
        if (name === "sys_user") h.insertedUsers.push(v);
        if (name === "tenant_member") h.insertedMembers.push(v);
        return b;
      };
      b.returning = () => Promise.resolve([{ id: h.newUserId }]);
      b.then = (res: (v: unknown) => void) => Promise.resolve([]).then(res);
      return b;
    },
  },
}));

vi.mock("@/lib/tenant-guard", () => ({
  verifyPathTenant: vi.fn(async () => undefined),
  tenantGuardErrorToNextResponse: () => null,
}));

import { POST } from "@/app/api/v1/tenants/[tenantId]/members/route";

function makeReq(body: Record<string, unknown>): NextRequest {
  return new NextRequest("http://localhost:5101/api/v1/tenants/t1/members", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

const CAROL_BODY = { username: "carol", email: "carol@acme.io", password: "password123" };

describe("M01.F04.I03 createTenantUser 重建即复用", () => {
  beforeEach(() => {
    h.selectRows.clear();
    h.insertedUsers.length = 0;
    h.insertedMembers.length = 0;
    h.newUserId = "new-user-1";
  });

  it("username/email 已有 sys_user（无成员关系）→ 复用该用户建 member，不插新 user", async () => {
    h.selectRows.set("sys_user", [{ id: "u-carol", username: "carol", email: "carol@acme.io" }]);
    h.selectRows.set("tenant_member", []);
    const res = await POST(makeReq(CAROL_BODY), {
      params: Promise.resolve({ tenantId: "t1" }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as { id: string };
    expect(body.id).toBe("u-carol"); // 既有 user id，不生成新 id
    expect(h.insertedUsers).toHaveLength(0); // 不插新 sys_user
    expect(h.insertedMembers).toHaveLength(1); // 只建成员关系
    expect(h.insertedMembers[0]?.userId).toBe("u-carol");
  });

  it("同租户已是成员 → 409 ALREADY_MEMBER，不重复建关系", async () => {
    h.selectRows.set("sys_user", [{ id: "u-carol", username: "carol", email: "carol@acme.io" }]);
    h.selectRows.set("tenant_member", [{ id: "m1", tenantId: "t1", userId: "u-carol" }]);
    const res = await POST(makeReq(CAROL_BODY), {
      params: Promise.resolve({ tenantId: "t1" }),
    });
    expect(res.status).toBe(409);
    const body = (await res.json()) as { code: string };
    expect(body.code).toBe("ALREADY_MEMBER");
    expect(h.insertedMembers).toHaveLength(0);
  });

  it("username 命中 A、email 命中 B（分属不同用户）→ 409 不猜", async () => {
    h.selectRows.set("sys_user", [
      { id: "u-a", username: "carol", email: "other@x.io" },
      { id: "u-b", username: "alice", email: "carol@acme.io" },
    ]);
    h.selectRows.set("tenant_member", []);
    const res = await POST(makeReq(CAROL_BODY), {
      params: Promise.resolve({ tenantId: "t1" }),
    });
    expect(res.status).toBe(409);
    expect(h.insertedUsers).toHaveLength(0);
  });

  it("无既有用户 → 走原路径：插新 sys_user + tenant_member（201）", async () => {
    h.selectRows.set("sys_user", []);
    h.selectRows.set("tenant_member", []);
    const res = await POST(makeReq(CAROL_BODY), {
      params: Promise.resolve({ tenantId: "t1" }),
    });
    expect(res.status).toBe(201);
    expect(h.insertedUsers).toHaveLength(1);
    expect(h.insertedMembers[0]?.userId).toBe("new-user-1");
  });

  // 批 18（2026-11-05 契约 password 改 optional）：复用路径无密码可传；
  // 创建新用户仍必填（后端显式 400 守卫）
  it("缺 password 但命中既有 sys_user → 201 复用挂成员（password 可缺省）", async () => {
    h.selectRows.set("sys_user", [{ id: "u-carol", username: "carol", email: "carol@acme.io" }]);
    h.selectRows.set("tenant_member", []);
    const { password: _omit, ...body } = CAROL_BODY;
    const res = await POST(makeReq(body), { params: Promise.resolve({ tenantId: "t1" }) });
    expect(res.status).toBe(201);
    expect(h.insertedUsers).toHaveLength(0);
    expect(h.insertedMembers).toHaveLength(1);
  });

  it("缺 password 且无命中 → 400（创建新用户路径 password 必填）", async () => {
    h.selectRows.set("sys_user", []);
    h.selectRows.set("tenant_member", []);
    const { password: _omit, ...body } = CAROL_BODY;
    const res = await POST(makeReq(body), { params: Promise.resolve({ tenantId: "t1" }) });
    expect(res.status).toBe(400);
    const body2 = (await res.json()) as { code: string; message: string };
    expect(body2.code).toBe("BAD_REQUEST");
    expect(body2.message).toContain("password is required");
    expect(h.insertedUsers).toHaveLength(0);
  });

  it("表名锚：sysUser/tenantMember 真实表名与 mock 分发键一致（防表改名静默漏桩）", () => {
    expect(getTableName(sysUser)).toBe("sys_user");
    expect(getTableName(tenantMember)).toBe("tenant_member");
  });
});
