"use client";

// M09 — 角色 ↔ 菜单授权（当前应用菜单树形勾选 + 保存）
// 批 14（2026-11-04 人工测试反馈）：页头描述 = 角色 角色名称（代码），不再显示 roleId 前缀
// 批 15（2026-11-04 人工测试反馈）：树形显示（原实现逐 app 平铺 Card，菜单多时不可读）
// 批 19（2026-11-07 人工测试反馈）：页内「选择应用」下拉移除
// 批 20（2026-11-07 人工测试反馈）：显示**当前应用**（头部应用切换器选中项）的菜单，
//   不再拉全部应用合树；「当前授权摘要」卡片删除

import { use, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
// 2026-09-11 E2E REQ-2026-005：barrel 死桩切真源（client-menus/tenant-role-menus）
import { clientMenusListSysMenus } from "@/api/endpoints/client-menus/client-menus";
import type { SysMenu } from "@/api/endpoints.schemas";
import { useTenantRolesGetSysRole } from "@/api/endpoints/tenant-roles/tenant-roles";
import {
  useTenantRoleMenusListSysRoleMenus,
  useTenantRoleMenusSetSysRoleMenus,
} from "@/api/endpoints/tenant-role-menus/tenant-role-menus";
import { useSelection } from "@/state/selection-context";
import { Button } from "@/components/ui/button";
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
import { buildTree, TreeTable } from "@/components/app/tree-table";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

// TreeTable 泛型约束 TreeNode（children 兼容）——SysMenu 契约不带 children，
// buildTree 产物按 admin menus 页先例断言 MenuNode（as unknown as）
type MenuNode = SysMenu & { children: MenuNode[] };

export default function RoleMenuGrantPage({
  params,
}: {
  params: Promise<{ tenantId: string; roleId: string }>;
}) {
  const { tenantId, roleId } = use(params);
  // 批 20：数据源 = 头部应用切换器选中项（selectedApp.id 即 clientId，app-switcher 写入）
  const { selectedApp } = useSelection();
  const { t } = useI18n();

  // 批 14：角色名/代码（描述显示 角色 角色名称（代码））
  const roleQ = useTenantRolesGetSysRole(tenantId, roleId);
  const role = roleQ.data?.data ?? null;

  const menusQ = useQuery({
    queryKey: ["roleMenuGrantMenus", tenantId, roleId, selectedApp.id],
    queryFn: async () => (await clientMenusListSysMenus(selectedApp.id)).data,
    enabled: !!tenantId && !!roleId && !!selectedApp.id,
  });
  const grantQ = useTenantRoleMenusListSysRoleMenus(tenantId, roleId, { clientId: "" } as never);
  const saveMut = useTenantRoleMenusSetSysRoleMenus();

  const [granted, setGranted] = useState<Set<string>>(new Set());
  // 用户已编辑（勾选/清空）即停覆盖式初始化——grant 数据（重）到达不冲掉编辑
  // （2026-12-06 人裁 bug 修复，react 仓镜像同批；CI run 47539099788 超时例=
  // 本缺陷时序形态：清空发生在 grant 在途，响应落地后 effect 无条件覆盖回授权集）
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (dirty) return;
    const ids = grantQ.data?.data?.menuIds ?? [];
    // 内容不变时保持旧引用（hook 桩每渲染给新 data 引用，直接 new Set 会引发
    // setGranted → 重渲染 → effect 再跑 的无限循环，jsdom 下堆爆）
    setGranted((prev) =>
      prev.size === ids.length && ids.every((id) => prev.has(id)) ? prev : new Set(ids),
    );
  }, [grantQ.data, dirty]);

  const menus = (menusQ.data ?? []) as SysMenu[];
  const tree = useMemo(() => buildTree(menus) as unknown as MenuNode[], [menusQ.data]);

  function toggle(id: string) {
    const next = new Set(granted);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setGranted(next);
    setDirty(true);
  }

  function clearAll() {
    setGranted(new Set());
    setDirty(true);
  }

  async function save() {
    try {
      await saveMut.mutateAsync({
        tenantId,
        roleId,
        data: { menuIds: Array.from(granted) },
        params: { clientId: "" } as never,
      });
      grantQ.refetch();
      toast.success(t("roleMenu.toastSaved"));
    } catch (err) {
      toast.error(t("common.saveFailed", { message: toApiError(err).message }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("roleMenu.title")}
        description={
          role ? (
            <>
              {t("roleMenu.roleLabel")}{" "}
              <span className="font-semibold text-slate-700">{role.roleName}</span>
              <span className="font-mono text-xs text-slate-500">
                {t("roleMenu.roleCode", { code: role.roleCode })}
              </span>
            </>
          ) : (
            t("roleMenu.roleLabel")
          )
        }
        actions={
          <div className="flex gap-2">
            <Button variant="outline" data-fn="M00.F04.I04" onClick={clearAll}>
              {t("roleMenu.clear")}
            </Button>
            <Button data-fn="M00.F04.I03" disabled={saveMut.isPending} onClick={save}>
              {saveMut.isPending
                ? t("common.saving")
                : t("roleMenu.saveCount", { count: granted.size })}
            </Button>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("roleMenu.currentAppMenus")}
            <span className="ml-2 text-xs text-slate-500">{selectedApp.name}</span>
            <span className="ml-2 text-xs font-mono text-slate-500">
              {t("common.itemsCount", { count: menus.length })}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          {menusQ.isPending ? (
            <p className="px-6 py-4 text-sm text-slate-500">{t("common.loading")}</p>
          ) : menus.length === 0 ? (
            <p className="px-6 py-4 text-sm text-slate-500">{t("roleMenu.noMenus")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>{t("common.menu")}</TableHead>
                  <TableHead className="text-right">{t("common.path")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TreeTable
                  nodes={tree}
                  getRowId={(m) => m.id}
                  renderRow={(m, { depth, hasChildren, expanded, onToggle }) => {
                    const checked = granted.has(m.id);
                    return (
                      <TableRow
                        key={m.id}
                        data-testid="menu-grant-row"
                        data-depth={depth}
                        className="cursor-pointer hover:bg-slate-50"
                        onClick={() => toggle(m.id)}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggle(m.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="h-4 w-4"
                          />
                        </TableCell>
                        <TableCell>
                          <span
                            className="inline-flex items-center gap-1 font-medium text-sm"
                            style={{ paddingLeft: depth * 20 }}
                          >
                            {hasChildren && (
                              <button
                                type="button"
                                aria-label={expanded ? t("common.collapse") : t("common.expand")}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggle();
                                }}
                                className="text-slate-400 hover:text-slate-600"
                              >
                                {expanded ? "▾" : "▸"}
                              </button>
                            )}
                            {m.title}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-slate-500">
                          {m.path}
                        </TableCell>
                      </TableRow>
                    );
                  }}
                />
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
