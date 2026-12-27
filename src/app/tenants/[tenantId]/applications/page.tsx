"use client";

// M00.F05 — 租户应用订阅列表（subscribe / update / remove）

import { use, useState } from "react";
import {
  useAdminClientsListClients,
  useTenantApplicationsListTenantApplications,
  useTenantApplicationsRemoveTenantApplication,
  useTenantApplicationsSubscribeTenantApplication,
  useTenantApplicationsUpdateTenantApplication,
} from "@/api/endpoints";
import type {
  SubscribeTenantApplicationRequest,
  TenantApplication,
  UpdateTenantApplicationRequest,
} from "@/api/endpoints.schemas";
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
import { CrudDialog, type FieldDef } from "@/components/app/crud-dialog";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

type Translate = ReturnType<typeof useI18n>["t"];

/** M00.F05 状态码（家族约定 2026-09-10）：0=待激活 / 1=启用 / 2=停用 */
function makeStatusOptions(tr: Translate) {
  return [
    { value: "0", label: tr("tenantApps.status.pending") },
    { value: "1", label: tr("tenantApps.status.active") },
    { value: "2", label: tr("tenantApps.status.suspended") },
  ];
}

function makeSubscribeFields(tr: Translate): FieldDef[] {
  return [
    {
      name: "clientId",
      label: tr("common.clientId"),
      required: true,
      placeholder: "lab-management",
    },
    {
      name: "expireTime",
      label: tr("common.expireTime"),
      placeholder: tr("tenantApps.expirePlaceholder"),
    },
  ];
}

function makeUpdateFields(tr: Translate): FieldDef[] {
  return [
    {
      name: "status",
      label: tr("common.status"),
      type: "select",
      required: true,
      defaultValue: "1",
      options: makeStatusOptions(tr),
    },
    {
      name: "expireTime",
      label: tr("common.expireTime"),
      placeholder: tr("tenantApps.expirePlaceholderShort"),
    },
  ];
}

function statusLabel(s: number, tr: Translate): string {
  return (
    makeStatusOptions(tr).find((o) => o.value === String(s))?.label ??
    tr("common.statusWithValue", { value: s })
  );
}

function formatExpire(expireTime: string | undefined, tr: Translate): string {
  if (!expireTime) return tr("common.permanent");
  return expireTime.slice(0, 10);
}

export default function TenantApplicationsListPage({
  params,
}: {
  params: Promise<{ tenantId: string }>;
}) {
  const { tenantId } = use(params);
  const { t: tr } = useI18n();
  const SUBSCRIBE_FIELDS = makeSubscribeFields(tr);
  const UPDATE_FIELDS = makeUpdateFields(tr);
  // 2026-12-06 人裁：页面单标题——租户上下文复述副标题（「X 的应用订阅」）退役，
  // 顶栏租户切换器已承载该信息；tenantQ 取名链随之整链退役。
  const list = useTenantApplicationsListTenantApplications(tenantId, {
    ...({} as any),
  });
  const subscribeMut = useTenantApplicationsSubscribeTenantApplication();
  const updateMut = useTenantApplicationsUpdateTenantApplication();
  const removeMut = useTenantApplicationsRemoveTenantApplication();

  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<TenantApplication | null>(null);
  const [removeTarget, setRemoveTarget] = useState<TenantApplication | null>(null);

  const apps = (list.data?.data?.items ?? []) as TenantApplication[];

  // 应用名称解析：单键 clientId → clientName（2026-09-12 契约形状收敛后唯一寻址路径）。
  const clientsQ = useAdminClientsListClients();
  const clients = (clientsQ.data?.data?.items ?? []) as Array<{
    clientId?: string;
    clientName?: string;
  }>;
  const appNameBy = new Map<string, string>();
  for (const c of clients) {
    if (c.clientId) appNameBy.set(c.clientId, c.clientName ?? "—");
  }
  const appName = (clientId: string) => appNameBy.get(clientId) ?? tr("common.unknownApp");

  async function onSubscribe(values: Record<string, unknown>) {
    try {
      await subscribeMut.mutateAsync({
        tenantId,
        data: {
          clientId: String(values.clientId ?? "").trim(),
          expireTime: values.expireTime ? String(values.expireTime) : undefined,
        } as SubscribeTenantApplicationRequest,
      });
      setSubscribeOpen(false);
      list.refetch();
      toast.success(tr("tenantApps.toastSubscribed"));
    } catch (err) {
      toast.error(tr("common.subscribeFailed", { message: toApiError(err).message }));
    }
  }

  async function onUpdate(values: Record<string, unknown>) {
    if (!editTarget) return;
    try {
      await updateMut.mutateAsync({
        tenantId,
        clientId: editTarget.clientId,
        data: {
          status: Number(values.status),
          expireTime: values.expireTime ? String(values.expireTime) : undefined,
        } as UpdateTenantApplicationRequest,
      });
      setEditTarget(null);
      list.refetch();
      toast.success(tr("tenantApps.toastUpdated"));
    } catch (err) {
      toast.error(tr("common.updateFailed", { message: toApiError(err).message }));
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;
    try {
      await removeMut.mutateAsync({ tenantId, clientId: removeTarget.clientId });
      setRemoveTarget(null);
      list.refetch();
      toast.success(tr("tenantApps.toastRemoved"));
    } catch (err) {
      toast.error(tr("common.unsubscribeFailed", { message: toApiError(err).message }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("nav.tenantApps")}
        actions={
          <Button data-fn="M00.F05.I02" onClick={() => setSubscribeOpen(true)}>
            {tr("tenantApps.subscribe")}
          </Button>
        }
      />
      <Card>
        <CardContent className="px-0">
          {list.isLoading ? (
            <LoadingState />
          ) : apps.length === 0 ? (
            <EmptyState
              title={tr("tenantApps.emptyTitle")}
              description={tr("tenantApps.emptyDescription")}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {/* 2026-11-04 人工测试反馈：客户端 ID 在前且定宽，应用名称吃剩余宽度；
                      第三批：界面去英文——Client ID → 客户端 ID */}
                  <TableHead className="w-44">{tr("common.clientId")}</TableHead>
                  <TableHead>{tr("common.appName")}</TableHead>
                  <TableHead className="w-20">{tr("common.status")}</TableHead>
                  <TableHead className="w-28">{tr("common.expireTime")}</TableHead>
                  <TableHead className="text-right">{tr("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apps.map((a) => (
                  <TableRow key={a.id} data-testid="tenant-app-row">
                    <TableCell className="font-mono text-xs">{a.clientId}</TableCell>
                    <TableCell className="font-medium">{appName(a.clientId)}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs ${
                          a.status === 1
                            ? "bg-blue-50 text-blue-700"
                            : a.status === 0
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {statusLabel(a.status, tr)}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {formatExpire(a.expireTime, tr)}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M00.F05.I03"
                        onClick={() => setEditTarget(a)}
                      >
                        {tr("common.edit")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M00.F05.I04"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setRemoveTarget(a)}
                      >
                        {tr("tenantApps.unsubscribe")}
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
        open={subscribeOpen}
        onOpenChange={setSubscribeOpen}
        title={tr("tenantApps.subscribe")}
        description={tr("tenantApps.subscribeDesc")}
        fields={SUBSCRIBE_FIELDS}
        submitText={tr("common.create")}
        loading={subscribeMut.isPending}
        onSubmit={onSubscribe}
      />

      <CrudDialog
        open={Boolean(editTarget)}
        onOpenChange={(o) => !o && setEditTarget(null)}
        title={tr("tenantApps.editTitle")}
        fields={UPDATE_FIELDS}
        initialValues={
          editTarget
            ? {
                status: String(editTarget.status),
                expireTime: editTarget.expireTime ?? "",
              }
            : undefined
        }
        loading={updateMut.isPending}
        onSubmit={onUpdate}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(o) => !o && setRemoveTarget(null)}
        title={tr("tenantApps.removeTitle", {
          name: removeTarget ? appName(removeTarget.clientId) : "",
        })}
        description={tr("tenantApps.removeDesc")}
        confirmText={tr("tenantApps.unsubscribe")}
        destructive
        loading={removeMut.isPending}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
