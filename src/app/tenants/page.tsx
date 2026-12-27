"use client";

// M00.F01 — 平台级租户管理（CRUD）

import { useState } from "react";
import { Check } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminTenantsCreateTenant,
  adminTenantsDeleteTenant,
  adminTenantsListTenants,
  adminTenantsUpdateTenant,
} from "@/api/endpoints/admin-tenants/admin-tenants";
import type { CreateTenantRequest, Tenant, UpdateTenantRequest } from "@/api/endpoints.schemas";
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
import { StatusBadge } from "@/components/app/status-badge";
import { EmptyState } from "@/components/app/empty-state";
import { LoadingState } from "@/components/app/loading-state";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { CrudDialog, type FieldDef } from "@/components/app/crud-dialog";
import { useSelection } from "@/state/selection-context";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/use-i18n";

type Translate = ReturnType<typeof useI18n>["t"];

function makeFields(tr: Translate): FieldDef[] {
  return [
    { name: "tenantKey", label: tr("common.code"), required: true, placeholder: "acme" },
    { name: "name", label: tr("common.name"), required: true, placeholder: "ACME Corp" },
    {
      name: "status",
      label: tr("common.status"),
      type: "select",
      required: true,
      defaultValue: "active",
      options: [
        { value: "active", label: tr("status.active") },
        { value: "suspended", label: tr("status.suspended") },
      ],
    },
  ];
}

// 编辑态：tenantKey 是身份字段（引用面：成员/应用/角色路径与 SSO clientId 接线），创建后不可改
// （2026-11-04 人工测试反馈：编辑租户 Code 不应可编辑）
function makeEditFields(tr: Translate): FieldDef[] {
  return makeFields(tr).map((f) => (f.name === "tenantKey" ? { ...f, disabled: true } : f));
}

// 状态徽章两态文案与表单下拉统一（2026-11-04 人工测试反馈批 12：启用/停用）
// 批 24 simplify：StatusBadge 默认文案已收敛 启用/停用，labels 覆盖不再需要

export default function TenantListPage() {
  const { selectedTenant, setSelectedTenant } = useSelection();
  const qc = useQueryClient();
  const { t: tr } = useI18n();
  const FIELDS = makeFields(tr);
  const EDIT_FIELDS = makeEditFields(tr);

  const list = useQuery({
    queryKey: ["adminTenantsListTenants"],
    queryFn: async () => (await adminTenantsListTenants()).data.items,
  });

  const createMut = useMutation({
    mutationFn: (data: CreateTenantRequest) => adminTenantsCreateTenant(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminTenantsListTenants"] });
      toast.success(tr("tenants.toastCreated"));
    },
    onError: (err) => toast.error(tr("common.createFailed", { message: toApiError(err).message })),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTenantRequest }) =>
      adminTenantsUpdateTenant(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminTenantsListTenants"] });
      toast.success(tr("tenants.toastUpdated"));
    },
    onError: (err) => toast.error(tr("common.updateFailed", { message: toApiError(err).message })),
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => adminTenantsDeleteTenant(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminTenantsListTenants"] });
      toast.success(tr("tenants.toastDeleted"));
    },
    onError: (err) => toast.error(tr("common.deleteFailed", { message: toApiError(err).message })),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Tenant | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Tenant | null>(null);

  const tenants = list.data ?? [];
  return (
    <div className="space-y-6">
      {/* 2026-12-06 人裁（页面单标题收口第二批扩展）：职责说明副标题与「已选中
          … (key)」复述退役——页头 h1 已是「租户维护」，选中态由行高亮承载 */}
      <PageHeader
        title={tr("tenants.title")}
        actions={
          <Button data-fn="M00.F01.I02" onClick={() => setCreateOpen(true)}>
            {tr("tenants.create")}
          </Button>
        }
      />
      <Card>
        <CardContent className="px-0">
          {list.isPending ? (
            <LoadingState />
          ) : tenants.length === 0 ? (
            <EmptyState
              title={tr("tenants.emptyTitle")}
              description={tr("tenants.emptyDescription")}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  {/* 2026-11-04 人工测试反馈：Code→代码；代码/状态定宽，名称吃剩余宽度 */}
                  <TableHead className="w-32">{tr("common.code")}</TableHead>
                  <TableHead>{tr("common.name")}</TableHead>
                  <TableHead className="w-20">{tr("common.status")}</TableHead>
                  <TableHead className="text-right">{tr("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((t) => {
                  const isSelected = t.id === selectedTenant.id;
                  return (
                    <TableRow
                      key={t.id}
                      data-testid="tenant-row"
                      data-selected={isSelected ? "true" : "false"}
                      onClick={() =>
                        setSelectedTenant({ id: t.id, name: t.name, key: t.tenantKey })
                      }
                      className={cn(
                        "cursor-pointer transition-colors",
                        isSelected && "bg-blue-50 hover:bg-blue-100",
                      )}
                    >
                      <TableCell>
                        {isSelected && (
                          <Check
                            className="h-4 w-4 text-blue-600"
                            data-testid="tenant-selected-mark"
                          />
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{t.tenantKey}</TableCell>
                      <TableCell className="font-medium">{t.name}</TableCell>
                      <TableCell>
                        <StatusBadge status={t.status as "active" | "suspended"} />
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          data-fn="M00.F01.I04"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditTarget(t);
                          }}
                        >
                          {tr("common.edit")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-fn="M00.F01.I05"
                          className="text-red-600 hover:text-red-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(t);
                          }}
                        >
                          {tr("common.delete")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CrudDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title={tr("tenants.create")}
        description={tr("tenants.createDesc")}
        fields={FIELDS}
        submitText={tr("common.create")}
        loading={createMut.isPending}
        onSubmit={async (values) => {
          await createMut.mutateAsync(values as unknown as CreateTenantRequest);
          setCreateOpen(false);
        }}
      />

      <CrudDialog
        open={Boolean(editTarget)}
        onOpenChange={(o) => !o && setEditTarget(null)}
        title={tr("tenants.editTitle")}
        fields={EDIT_FIELDS}
        initialValues={
          editTarget
            ? { tenantKey: editTarget.tenantKey, name: editTarget.name, status: editTarget.status }
            : undefined
        }
        loading={updateMut.isPending}
        onSubmit={async (values) => {
          if (!editTarget) return;
          await updateMut.mutateAsync({
            id: editTarget.id,
            data: {
              name: values.name as string,
              status: values.status as "active" | "suspended",
            },
          });
          setEditTarget(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={tr("tenants.deleteTitle", { name: deleteTarget?.name ?? "" })}
        description={tr("tenants.deleteDesc")}
        confirmText={tr("common.delete")}
        destructive
        loading={deleteMut.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteMut.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
