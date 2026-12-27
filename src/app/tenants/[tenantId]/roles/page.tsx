"use client";

// M02.F01 — tenant-scoped 角色列表（CRUD + 菜单授权入口）

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
// 2026-09-11 E2E REQ-2026-005：barrel 死桩切真源 + 契约字段 code/name→roleCode/roleName
import {
  useTenantRolesCreateSysRole,
  useTenantRolesDeleteSysRole,
  useTenantRolesListSysRoles,
  useTenantRolesUpdateSysRole,
} from "@/api/endpoints/tenant-roles/tenant-roles";
import type { CreateSysRoleRequest, SysRole, UpdateSysRoleRequest } from "@/api/endpoints.schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/app/empty-state";
import { LoadingState } from "@/components/app/loading-state";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { CrudDialog, type FieldDef, type FieldValue } from "@/components/app/crud-dialog";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

type Translate = ReturnType<typeof useI18n>["t"];

// PERMISSION_OPTIONS 已废止（role_permissions 表 DROP，M00.F04.I01 仅 springboot 仓实现）

function makeFields(tr: Translate): FieldDef[] {
  return [
    { name: "roleCode", label: tr("common.code"), required: true, placeholder: "admin" },
    {
      name: "roleName",
      label: tr("common.name"),
      required: true,
      placeholder: tr("roles.namePlaceholder"),
    },
  ];
}

function makeEditFields(tr: Translate): FieldDef[] {
  return makeFields(tr).filter((f) => f.name !== "roleCode");
}

export default function RoleListPage({ params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = use(params);
  const qc = useQueryClient();
  const { t: tr } = useI18n();
  const FIELDS = makeFields(tr);
  const EDIT_FIELDS = makeEditFields(tr);
  // 2026-12-06 人裁：页面单标题——租户上下文复述副标题（「X 的角色矩阵」）退役，
  // 顶栏租户切换器已承载该信息；tenantQ 取名链随之整链退役。
  const list = useTenantRolesListSysRoles(tenantId, { clientId: "" } as never);
  const createMut = useTenantRolesCreateSysRole();
  const updateMut = useTenantRolesUpdateSysRole();
  const deleteMut = useTenantRolesDeleteSysRole();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SysRole | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SysRole | null>(null);

  const roles = (list.data?.data?.items ?? []) as SysRole[];

  async function onCreate(values: Record<string, unknown>) {
    try {
      await createMut.mutateAsync({
        tenantId,
        data: { ...(values as unknown as CreateSysRoleRequest), clientId: "saas-console" },
      });
      setCreateOpen(false);
      list.refetch();
      toast.success(tr("roles.toastCreated"));
    } catch (err) {
      toast.error(tr("common.createFailed", { message: toApiError(err).message }));
    }
  }

  async function onUpdate(values: Record<string, unknown>) {
    if (!editTarget) return;
    try {
      await updateMut.mutateAsync({
        tenantId,
        roleId: editTarget.id,
        data: { roleName: values.roleName as string } as UpdateSysRoleRequest,
      });
      setEditTarget(null);
      list.refetch();
      toast.success(tr("roles.toastUpdated"));
    } catch (err) {
      toast.error(tr("common.updateFailed", { message: toApiError(err).message }));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync({ tenantId, roleId: deleteTarget.id });
      setDeleteTarget(null);
      list.refetch();
      toast.success(tr("roles.toastDeleted"));
    } catch (err) {
      toast.error(tr("common.deleteFailed", { message: toApiError(err).message }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("roles.title")}
        actions={
          <Button data-fn="M00.F03.I02" onClick={() => setCreateOpen(true)}>
            {tr("roles.create")}
          </Button>
        }
      />
      <Card>
        <CardContent className="px-0">
          {list.isPending ? (
            <LoadingState />
          ) : roles.length === 0 ? (
            <EmptyState title={tr("roles.emptyTitle")} description={tr("roles.emptyDescription")} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tr("common.code")}</TableHead>
                  <TableHead>{tr("common.name")}</TableHead>
                  <TableHead className="text-right">{tr("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((r) => (
                  <TableRow key={r.id} data-testid="role-row">
                    <TableCell className="font-mono text-xs">{r.roleCode}</TableCell>
                    <TableCell className="font-medium">{r.roleName}</TableCell>
                    <TableCell className="text-right space-x-1">
                      {/* 权限矩阵按钮已废止（role_permissions 表 DROP，setPermissions endpoint 整体删） */}
                      <Button variant="ghost" size="sm" data-fn="M00.F04.I02" asChild>
                        <Link href={`/tenants/${tenantId}/roles/${r.id}/menus`}>
                          {tr("roles.menuGrant")}
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M00.F03.I04"
                        onClick={() => setEditTarget(r)}
                      >
                        {tr("common.edit")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M00.F03.I05"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setDeleteTarget(r)}
                      >
                        {tr("common.delete")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CrudDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title={tr("roles.create")}
        fields={FIELDS}
        submitText={tr("common.create")}
        loading={createMut.isPending}
        onSubmit={onCreate}
      />

      <CrudDialog
        open={Boolean(editTarget)}
        onOpenChange={(o) => !o && setEditTarget(null)}
        title={tr("roles.editTitle")}
        fields={EDIT_FIELDS}
        initialValues={editTarget ? { roleName: editTarget.roleName } : undefined}
        loading={updateMut.isPending}
        onSubmit={onUpdate}
      />

      {/* M00.F04.I01 权限矩阵：role_permissions 表已废止，对话框整体删。springboot 仓实现仍提供 setPermissions endpoint。 */}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={tr("roles.deleteTitle", { name: deleteTarget?.roleName ?? "" })}
        description={tr("roles.deleteDesc")}
        confirmText={tr("common.delete")}
        destructive
        loading={deleteMut.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
