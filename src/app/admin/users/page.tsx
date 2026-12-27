"use client";

// M01.F05 — 平台级用户管理（REQ-2026-038 §4，2026-11-07 人裁）
// 数据源 GET /api/v1/admin/users（listSysUsers）：全平台 sys_user 模糊搜索。
// 只读列表——写操作（创建/状态）在租户成员域（M00.F02），本页不重复。

import { useState } from "react";
import { Search } from "lucide-react";
import { useAdminUsersListSysUsers } from "@/api/endpoints/admin-users/admin-users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { EmptyState } from "@/components/app/empty-state";
import { LoadingState } from "@/components/app/loading-state";
import { useI18n } from "@/i18n/use-i18n";

/** 展示行：契约 SysUser（status 为字符串三态 active/invited/disabled）。
 * 批 24 simplify：StatusBadge 默认文案（启用/已邀请/已禁用）与本页一致，labels 不再传。 */
interface UserRow {
  id: string;
  username: string;
  email?: string;
  status: "active" | "invited" | "disabled";
}

export default function AdminUsersPage() {
  const { t } = useI18n();
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");

  const list = useAdminUsersListSysUsers({ query: query || undefined, page: 0, pageSize: 20 });
  const users = (list.data?.data?.items ?? []) as unknown as UserRow[];

  function onSearch() {
    setQuery(searchInput.trim());
  }

  return (
    <div className="space-y-6" data-fn="M01.F05.I01">
      <PageHeader title={t("adminUsers.title")} description={t("adminUsers.description")} />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <span>{t("adminUsers.listTitle", { count: users.length })}</span>
            <span className="flex items-center gap-2 font-normal">
              {/* 批 24 simplify：裸 input 换 ui Input（共享 border/focus 样式，批 21 时裸写的手工 Tailwind 退役） */}
              <Input
                data-testid="admin-users-search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onSearch();
                }}
                placeholder={t("adminUsers.searchPlaceholder")}
                className="h-8 w-64"
              />
              <Button
                variant="outline"
                size="sm"
                data-testid="admin-users-search-btn"
                onClick={onSearch}
              >
                <Search className="h-4 w-4" />
                {t("common.search")}
              </Button>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          {list.isPending ? (
            <LoadingState />
          ) : users.length === 0 ? (
            <EmptyState
              title={t("adminUsers.emptyTitle")}
              description={t("adminUsers.emptyDescription")}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("common.username")}</TableHead>
                  <TableHead>{t("common.email")}</TableHead>
                  <TableHead>{t("common.status")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} data-testid="admin-user-row">
                    <TableCell className="font-medium">{u.username}</TableCell>
                    <TableCell>{u.email ?? "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={u.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
