// M04.F01.I04 — updateApp（编辑应用）PATCH status 形状对齐契约
//
// 现象（批 22，2026-11-07 人工测试反馈）：应用维护页编辑保存 → 400 Bad Request。
// 根因：页面按契约 UpdateOAuthClientRequest.status?: int32 发数字（1/0），
//       但 PATCH 口 zod `status: z.enum(["active","disabled"])` 只收枚举字符串
//       ——创建口是 z.union([0,1,"active","disabled"]) 双收所以创建没事，PATCH 偏离契约。
// 修复方向：PATCH 口对齐创建口 union（契约 int32 + 历史枚举串双收），数字落库映射 1/0。
//
// 测试形态：mock @/db（drizzle 链式桩）+ mock tenant-guard，直调 route PATCH handler。
// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTableName, type Table } from "drizzle-orm";
import { NextRequest } from "next/server";

const h = vi.hoisted(() => ({
  selectRows: [] as unknown[],
  updateSets: [] as Record<string, unknown>[],
}));

vi.mock("@/db", () => ({
  db: {
    select: () => {
      const b: Record<string, unknown> = {};
      b.from = () => b;
      b.where = () => b;
      b.limit = () => b;
      b.then = (res: (v: unknown) => void, rej: (e: unknown) => void) =>
        Promise.resolve(h.selectRows).then(res, rej);
      return b;
    },
    update: () => {
      const b: Record<string, unknown> = {};
      b.set = (v: Record<string, unknown>) => {
        h.updateSets.push(v);
        return b;
      };
      b.where = () => b;
      b.returning = () =>
        Promise.resolve([
          {
            id: "row-1",
            clientId: "lab-management",
            clientName: "已更新名",
            status: 1,
          },
        ]);
      return b;
    },
  },
}));

vi.mock("@/lib/tenant-guard", () => ({
  verifyPathTenant: vi.fn(async () => undefined),
  tenantGuardErrorToNextResponse: () => null,
}));

import { PATCH } from "@/app/api/v1/admin/clients/[clientId]/route";

function makeReq(body: Record<string, unknown>): NextRequest {
  return new NextRequest("http://localhost:5101/api/v1/admin/clients/lab-management", {
    method: "PATCH",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

const EXISTING = {
  id: "row-1",
  clientId: "lab-management",
  clientName: "旧名",
  status: 1,
};

describe("M04.F01.I04 updateApp PATCH status 契约形状", () => {
  beforeEach(() => {
    h.selectRows = [EXISTING];
    h.updateSets.length = 0;
  });

  // 契约 UpdateOAuthClientRequest.status?: int32 —— 页面发数字必须收（本批 400 根因）
  it("status 数字 1 收下且落库映射 1", async () => {
    const resp = await PATCH(makeReq({ clientName: "已更新名", status: 1 }), {
      params: Promise.resolve({ clientId: "lab-management" }),
    });
    expect(resp.status).toBe(200);
    expect(h.updateSets).toHaveLength(1);
    expect(h.updateSets[0]!.status).toBe(1);
  });

  it("status 数字 0 落库映射 0（不禁用变启用）", async () => {
    const resp = await PATCH(makeReq({ status: 0 }), {
      params: Promise.resolve({ clientId: "lab-management" }),
    });
    expect(resp.status).toBe(200);
    expect(h.updateSets[0]!.status).toBe(0);
  });

  // 历史枚举串形状保持兼容（创建口 union 同款）
  it("status 枚举串 active/disabled 兼容收下", async () => {
    const respActive = await PATCH(makeReq({ status: "active" }), {
      params: Promise.resolve({ clientId: "lab-management" }),
    });
    expect(respActive.status).toBe(200);
    expect(h.updateSets[0]!.status).toBe(1);
    h.updateSets.length = 0;
    const respDisabled = await PATCH(makeReq({ status: "disabled" }), {
      params: Promise.resolve({ clientId: "lab-management" }),
    });
    expect(respDisabled.status).toBe(200);
    expect(h.updateSets[0]!.status).toBe(0);
  });
});
