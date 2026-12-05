// tenant 域两态正典（2026-12-05 人裁，suite ADR-0057；全家族两态收敛批）：
// tenant.status smallint 只有两态 1=active(启用) / 0=suspended(停用)。
// 映射唯一正本在 src/lib/status.ts（批 24 收敛位的同批扩展），admin/tenants
// 两路由消费；不复用 sysUser 四值语义（ADR-0032 不动）。
// 历史值（灌库旧 2/3）读侧一律 suspended——严格两态，非 1 即停用（ADR-0057）。
import { describe, it, expect } from "vitest";
import { tenantStatusFromSmallint, tenantStatusToSmallint } from "@/lib/status";

describe("tenantStatus 两态正典（ADR-0057）", () => {
  it("读侧：1→active；0/2/3/未知→suspended（非 1 即停用）", () => {
    expect(tenantStatusFromSmallint(1)).toBe("active");
    expect(tenantStatusFromSmallint(0)).toBe("suspended");
    expect(tenantStatusFromSmallint(2)).toBe("suspended"); // 历史 1/2 制
    expect(tenantStatusFromSmallint(3)).toBe("suspended"); // 灌库旧四值
    expect(tenantStatusFromSmallint(99)).toBe("suspended");
  });

  it("写侧：suspended→0，active→1；undefined 透传（PATCH 部分更新语义）", () => {
    expect(tenantStatusToSmallint("suspended")).toBe(0);
    expect(tenantStatusToSmallint("active")).toBe(1);
    expect(tenantStatusToSmallint(undefined)).toBeUndefined();
  });
});

// 私有灌库面（scripts/seed-db.mjs，prod 镜像首启从 src/seeds 灌）与 shared
// 灌库同批两态收敛——prod 首启灌出的 tenant.status 必须也是 0/1，否则 prod
// 面重建即复发 initech=3 错位。与 shared scripts/seed-db.mjs 导出同名同义。
describe("私有灌库面 tenantStatusToSmallint 与 shared 同义（ADR-0057）", async () => {
  const { tenantStatusToSmallint: pourTenantStatus } = await import("../scripts/seed-db.mjs");
  it("suspended→0，active→1，数字透传", () => {
    expect(pourTenantStatus("suspended")).toBe(0);
    expect(pourTenantStatus("active")).toBe(1);
    expect(pourTenantStatus(1)).toBe(1);
    expect(pourTenantStatus(0)).toBe(0);
  });
});
