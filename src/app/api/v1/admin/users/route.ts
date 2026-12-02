// /api/v1/admin/users — 全平台用户模糊搜索（2026-11-05 人裁，shared 新 op listSysUsers）
//
// TypeSpec: tsp/routes/admin-users.tsp
//   listSysUsers(@query query?, @query page?, @query pageSize?): Page<SysUser>
// 语义：
//   - query contains 匹配 username/email（ilike 大小写不敏感）；缺省列全量
//   - 分页 0 基（Spring Data Pageable），GET → Page<SysUser>
//   - 平台级（不 tenant-scoped）：verifyPathTenant(null) 只要 JWT 存在即可
// 「添加成员 = 选择不在成员中的用户（不创建 sys_user）」UI 的数据源；
// 契约 SysUser 无 password 字段，响应不泄漏凭据。

import { NextRequest, NextResponse } from "next/server";
import { ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { sysUser } from "@/db/schema";
import { verifyPathTenant, tenantGuardErrorToNextResponse } from "@/lib/tenant-guard";
import { sysUserStatusFromSmallint } from "@/lib/status";

const PAGE_DEFAULT = 20;
const PAGE_MAX = 100;

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    await verifyPathTenant(null, req.headers.get("authorization"));
    const url = new URL(req.url);
    const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
    const pageSize = Math.min(
      PAGE_MAX,
      Math.max(1, Number(url.searchParams.get("pageSize") ?? PAGE_DEFAULT)),
    );
    const query = (url.searchParams.get("query") ?? "").trim();

    let where: SQL | undefined;
    if (query) {
      const pat = `%${query}%`;
      where = or(ilike(sysUser.username, pat), ilike(sysUser.email, pat));
    }

    // 批 24 simplify：count 与 items 两查询相互独立，并行省一个串行往返
    const [totalResult, items] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(sysUser)
        .where(where),
      db
        .select({
          id: sysUser.id,
          username: sysUser.username,
          email: sysUser.email,
          mobile: sysUser.mobile,
          status: sysUser.status,
          createdAt: sysUser.createdAt,
          updatedAt: sysUser.updatedAt,
        })
        .from(sysUser)
        .where(where)
        .limit(pageSize)
        .offset(page * pageSize)
        .orderBy(sql`created_at DESC`),
    ]);
    const total = totalResult[0]?.count ?? 0;

    return NextResponse.json({
      items: items.map((u) => ({ ...u, status: sysUserStatusFromSmallint(u.status) })),
      page,
      pageSize,
      total,
    });
  } catch (e) {
    const guardResp = tenantGuardErrorToNextResponse(e);
    if (guardResp) return guardResp;
    throw e;
  }
}
