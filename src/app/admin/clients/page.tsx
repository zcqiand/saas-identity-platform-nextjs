"use client";

// M04 — 平台级应用管理（CRUD + 启用/停用；同时承担 OAuth client 职责）
// 数据源直连真源 tag 模块 admin-clients（此前 import legacy 死桩 → 列表恒空）。
// 2026-09-12 形状收敛：fixture 与后端已统一为契约 OAuthClient
// （clientId/clientName/status:number），不再读旧 App 形状的 code/name。

import { useState } from "react";
import Link from "next/link";
import {
  useAdminClientsCreateClient,
  useAdminClientsDeleteClient,
  useAdminClientsListClients,
  useAdminClientsSetClientStatus,
  useAdminClientsUpdateClient,
} from "@/api/endpoints/admin-clients/admin-clients";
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
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

type Translate = ReturnType<typeof useI18n>["t"];

/** 展示行：契约 OAuthClient（status 为数字 smallint，家族约定 1=启用 / 0=停用）。
 * 批 23：icon/sortOrder/isFirstParty 幻影字段已从接口面剔除（契约/DB/逻辑三处全无）。 */
interface AppRow {
  id: string;
  clientId: string;
  clientName: string;
  description?: string;
  scopes?: string[] | string;
  status: number;
}

function makeFields(tr: Translate): FieldDef[] {
  return [
    {
      name: "clientName",
      label: tr("common.name"),
      required: true,
      placeholder: tr("clients.field.namePlaceholder"),
    },
    {
      name: "clientId",
      label: tr("common.clientId"),
      required: true,
      placeholder: "lab-management",
    },
    {
      name: "status",
      label: tr("common.status"),
      type: "select",
      required: true,
      defaultValue: "1",
      options: [
        { value: "1", label: tr("status.active") },
        { value: "0", label: tr("status.suspended") },
      ],
    },
    { name: "scopesText", label: tr("clients.field.scopes"), placeholder: "lab.read, lab.write" },
  ];
}

function makeEditFields(tr: Translate): FieldDef[] {
  return makeFields(tr).filter((f) => f.name !== "clientId");
}

// status 家族约定：契约/后端/fixture 全是 smallint 数字（1=启用 / 0=停用）
const statusIsActive = (s: unknown) => s === 1;
// 批 24 simplify：StatusBadge 默认文案已收敛 启用/停用，labels 覆盖不再需要

const rowName = (a: AppRow) => a.clientName;
const rowScopes = (a: AppRow): string[] =>
  Array.isArray(a.scopes) ? a.scopes : a.scopes ? String(a.scopes).split(",").filter(Boolean) : [];

function toClientInput(values: Record<string, unknown>): Record<string, unknown> {
  return {
    status: Number(values.status ?? 1),
    // 契约 CreateOAuthClientRequest 必填：clientId/clientName/clientSecret/grantTypes/redirectUris
    clientId: String(values.clientId ?? "").trim(),
    clientName: String(values.clientName ?? "").trim(),
    clientSecret: `sec-${Math.random().toString(36).slice(2, 14)}`,
    grantTypes: "authorization_code,client_credentials",
    redirectUris: "",
    scopes: values.scopesText
      ? String(values.scopesText)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .join(",")
      : "",
  };
}

export default function AppListPage() {
  const { t: tr } = useI18n();
  const FIELDS = makeFields(tr);
  const EDIT_FIELDS = makeEditFields(tr);
  const list = useAdminClientsListClients();
  const createMut = useAdminClientsCreateClient();
  const updateMut = useAdminClientsUpdateClient();
  const deleteMut = useAdminClientsDeleteClient();
  const statusMut = useAdminClientsSetClientStatus();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AppRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AppRow | null>(null);

  const apps = (list.data?.data?.items ?? []) as unknown as AppRow[];

  async function onCreate(values: Record<string, unknown>) {
    try {
      await createMut.mutateAsync({
        data: toClientInput(values) as never,
      });
      setCreateOpen(false);
      list.refetch();
      toast.success(tr("clients.toastCreated"));
    } catch (err) {
      toast.error(tr("common.createFailed", { message: toApiError(err).message }));
    }
  }

  async function onUpdate(values: Record<string, unknown>) {
    if (!editTarget) return;
    try {
      await updateMut.mutateAsync({
        clientId: editTarget.clientId,
        data: {
          clientName: values.clientName as string,
          status: Number(values.status ?? 1),
          scopes: values.scopesText
            ? String(values.scopesText)
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .join(",")
            : "",
        } as never,
      });
      setEditTarget(null);
      list.refetch();
      toast.success(tr("clients.toastUpdated"));
    } catch (err) {
      toast.error(tr("common.updateFailed", { message: toApiError(err).message }));
    }
  }

  async function toggleStatus(a: AppRow) {
    try {
      await statusMut.mutateAsync({
        clientId: a.clientId,
        data: { status: statusIsActive(a.status) ? 0 : 1 },
      } as never);
      list.refetch();
      toast.success(tr("clients.toastStatus"));
    } catch (err) {
      toast.error(tr("common.statusToggleFailed", { message: toApiError(err).message }));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync({ clientId: deleteTarget.clientId });
      setDeleteTarget(null);
      list.refetch();
      toast.success(tr("clients.toastDeleted"));
    } catch (err) {
      toast.error(tr("common.deleteFailed", { message: toApiError(err).message }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("clients.title")}
        description={tr("clients.description")}
        actions={
          <Button data-fn="M04.F01.I02" onClick={() => setCreateOpen(true)}>
            {tr("clients.create")}
          </Button>
        }
      />
      <Card>
        {/* 2026-12-06 人裁（页面单标题收口第四处）：卡片级「应用列表 (N)」复述标题
            退役——页头 h1 已是「应用维护」 */}
        <CardContent className="px-0">
          {list.isPending ? (
            <LoadingState />
          ) : apps.length === 0 ? (
            <EmptyState
              title={tr("clients.emptyTitle")}
              description={tr("clients.emptyDescription")}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tr("common.code")}</TableHead>
                  <TableHead>{tr("common.name")}</TableHead>
                  <TableHead>{tr("common.status")}</TableHead>
                  <TableHead className="text-right">{tr("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apps.map((a) => (
                  <TableRow key={a.id} data-testid="app-row">
                    <TableCell>
                      <div className="font-mono text-xs">{a.clientId}</div>
                      <div className="font-mono text-[10px] text-slate-500">
                        clientId: {a.clientId}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{rowName(a)}</TableCell>
                    <TableCell>
                      <StatusBadge status={statusIsActive(a.status) ? "active" : "suspended"} />
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M04.F02.I01"
                        onClick={() => toggleStatus(a)}
                      >
                        {statusIsActive(a.status) ? tr("common.disable") : tr("common.enable")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M04.F01.I04"
                        onClick={() => setEditTarget(a)}
                      >
                        {tr("common.edit")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M04.F01.I05"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setDeleteTarget(a)}
                      >
                        {tr("common.delete")}
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/clients/${a.clientId}/menus`}>
                          {tr("clients.menuLink")}
                        </Link>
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
        title={tr("clients.create")}
        description={tr("clients.createDesc")}
        fields={FIELDS}
        submitText={tr("common.create")}
        loading={createMut.isPending}
        onSubmit={onCreate}
      />

      <CrudDialog
        open={Boolean(editTarget)}
        onOpenChange={(o) => !o && setEditTarget(null)}
        title={tr("clients.editTitle")}
        fields={EDIT_FIELDS}
        initialValues={
          editTarget
            ? {
                clientName: rowName(editTarget),
                status: String(editTarget.status ?? 1),
                scopesText: rowScopes(editTarget).join(", "),
              }
            : undefined
        }
        loading={updateMut.isPending}
        onSubmit={onUpdate}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={tr("clients.deleteTitle", { name: deleteTarget ? rowName(deleteTarget) : "" })}
        description={tr("clients.deleteDesc")}
        confirmText={tr("common.delete")}
        destructive
        loading={deleteMut.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
