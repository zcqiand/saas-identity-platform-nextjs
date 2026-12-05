// sys_user.status smallint ↔ 契约字符串映射（家族约定 2026-09-10）：
// 1=active, 2=invited, 0=disabled。
// 批 24 simplify：此前 7 个路由各持一份私有 statusFromSmallint（值域互有出入，
// 多数缺 2=invited），本函数是唯一正本；既有路由的窄值域版本随触碰逐步收敛。

export type SysUserStatus = "active" | "invited" | "disabled";

export function sysUserStatusFromSmallint(n: number): SysUserStatus {
  if (n === 2) return "invited";
  if (n === 0) return "disabled";
  return "active";
}

// tenant.status smallint ↔ 契约字符串（2026-12-05 人裁两态正典，suite ADR-0057；
// 全家族两态收敛批）：只有 1=active(启用) / 0=suspended(停用)。与 sysUser 四值
// （ADR-0032）分域——member/user 域不动。历史值（旧 1/2 制灌库 3）读侧一律
// suspended：严格两态，非 1 即停用。
export type TenantStatus = "active" | "suspended";

export function tenantStatusFromSmallint(n: number): TenantStatus {
  return n === 1 ? "active" : "suspended";
}

export function tenantStatusToSmallint(s: TenantStatus | undefined): number | undefined {
  if (s === undefined) return undefined;
  return s === "suspended" ? 0 : 1;
}
