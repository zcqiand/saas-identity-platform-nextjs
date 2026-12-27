"use client";

// M08 — 应用下树形菜单 CRUD（v0.5.0：换 src/components/app/tree-table.tsx）

import { use, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderTree } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdminClientsListClients } from "@/api/endpoints/admin-clients/admin-clients";
import {
  useClientMenusCreateSysMenu,
  useClientMenusDeleteSysMenu,
  useClientMenusListSysMenus,
  useClientMenusMoveSysMenu,
  useClientMenusUpdateSysMenu,
} from "@/api/endpoints/client-menus/client-menus";
import type {
  CreateSysMenuRequest,
  OAuthClient,
  SysMenu,
  UpdateSysMenuRequest,
} from "@/api/endpoints.schemas";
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
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { CrudDialog, type FieldDef } from "@/components/app/crud-dialog";
import {
  TreeTable,
  TreeToggleIcon,
  buildTree,
  parentMenuOptions,
} from "@/components/app/tree-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSelection } from "@/state/selection-context";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

type Translate = ReturnType<typeof useI18n>["t"];

function makeFields(tr: Translate): FieldDef[] {
  return [
    { name: "code", label: tr("common.code"), required: true, placeholder: "m-xxx" },
    {
      name: "name",
      label: tr("common.name"),
      required: true,
      placeholder: tr("menus.namePlaceholder"),
    },
    { name: "path", label: tr("common.path"), placeholder: "receipts" },
    {
      name: "type",
      label: tr("common.type"),
      type: "select",
      required: true,
      defaultValue: "menu",
      options: [
        { value: "directory", label: tr("menu.typeOption.directory") },
        { value: "menu", label: tr("menu.typeOption.menu") },
        { value: "button", label: tr("menu.typeOption.button") },
      ],
    },
    // 批 24 simplify：parentId 字段不再进 FIELDS——新建弹窗此前 [FIELDS, {parentId}] 出现
    // 两个同名 select（残影 + React 重复 key）；现在三处弹窗统一显式追加这一份。
    {
      name: "sortOrder",
      label: tr("common.sortOrder"),
      type: "number",
      defaultValue: 0,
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
  ];
}

function makeEditFields(tr: Translate): FieldDef[] {
  return makeFields(tr).filter((f) => f.name !== "code");
}

/** 父菜单 FieldDef 工厂（批 24 simplify：options 统一走 tree-table.parentMenuOptions，
 * excludeId 排除自身，防把自己挂成自己的父级） */
function makeParentMenuField(
  rows: Array<{ id: string; depth: number; title?: string; path?: string }>,
  excludeId: string | undefined,
  tr: Translate,
): FieldDef {
  return {
    name: "parentId",
    label: tr("common.parentMenu"),
    type: "select",
    defaultValue: "",
    options: parentMenuOptions(rows, excludeId, tr),
  };
}

/** 把扁平菜单构造成带 children 的树（v0.5.0：替代旧 flatten 函数）。
 * 旧实现按 `(n as any).children` 走，但 API 返回的是扁平列表 + parentId，
 * 旧实现其实从未渲染出子菜单 —— v0.5.0 用 buildTree 真正构造树。 */
/** 展示名：契约 SysMenu 是 title，msw fixture 同样有 title；code 兜底 path。 */
const menuName = (m: SysMenu) => m.title ?? m.path ?? m.id;
const menuCode = (m: SysMenu) => (m as unknown as { code?: string }).code ?? m.path ?? m.id;

type MenuNode = SysMenu & { children: MenuNode[] };

function buildMenuTree(flat: SysMenu[]): MenuNode[] {
  return buildTree(flat) as unknown as MenuNode[];
}

function flattenVisibleForSelect(
  nodes: MenuNode[],
  depth = 0,
): Array<MenuNode & { depth: number }> {
  const out: Array<MenuNode & { depth: number }> = [];
  for (const n of nodes) {
    out.push({ ...n, depth });
    if (n.children?.length) out.push(...flattenVisibleForSelect(n.children, depth + 1));
  }
  return out;
}

export default function MenuTreePage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId: initialAppId } = use(params);
  const { selectedApp, setSelectedApp } = useSelection();
  const qc = useQueryClient();
  const router = useRouter();
  const { t: tr } = useI18n();
  const FIELDS = makeFields(tr);
  const EDIT_FIELDS = makeEditFields(tr);

  const allAppsQ = useAdminClientsListClients();
  const allApps = (allAppsQ.data?.data?.items ?? []) as unknown as OAuthClient[];
  // URL 路径用 OAuthClient.clientId（slug 如 "lab-management"）；下拉 value 必须跟 URL 一致，
  // 否则 Select 显示 placeholder 且 onChange 找不到项。fallback 也走 clientId。
  const selectedAppCode = initialAppId || selectedApp.id || allApps[0]?.clientId || "";
  const currentApp = allApps.find((a) => a.clientId === selectedAppCode) ?? allApps[0];
  const selectedAppId = selectedAppCode; // 后续 menusQ/mutation 统一用 slug（后端已兼容 Guid↔code）

  const menusQ = useClientMenusListSysMenus(selectedAppId);
  const createMut = useClientMenusCreateSysMenu();
  const updateMut = useClientMenusUpdateSysMenu();
  const deleteMut = useClientMenusDeleteSysMenu();
  const moveMut = useClientMenusMoveSysMenu();

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SysMenu | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SysMenu | null>(null);
  const [moveTarget, setMoveTarget] = useState<SysMenu | null>(null);

  const menuTree = useMemo(
    () => buildMenuTree((menusQ.data?.data ?? []) as unknown as SysMenu[]),
    [menusQ.data],
  );
  // 父菜单下拉用：展开所有节点的扁平视图（无视 expand/collapse 状态）
  const rowsForSelect = useMemo(() => flattenVisibleForSelect(menuTree), [menuTree]);

  async function onCreate(values: Record<string, unknown>) {
    const parentId =
      values.parentId && values.parentId !== "" ? String(values.parentId) : undefined;
    try {
      await createMut.mutateAsync({
        clientId: selectedAppId,
        data: {
          clientId: selectedAppId,
          code: String(values.code ?? "").trim(),
          name: String(values.name ?? "").trim(),
          path: (values.path as string) || undefined,
          type: values.type as "directory" | "menu" | "button",
          parentId,
          sortOrder: Number(values.sortOrder ?? 0),
          status: Number(values.status ?? 1),
        } as unknown as CreateSysMenuRequest,
      });
      setCreateOpen(false);
      menusQ.refetch();
      toast.success(tr("menus.toastCreated"));
    } catch (err) {
      toast.error(tr("common.createFailed", { message: toApiError(err).message }));
    }
  }

  async function onUpdate(values: Record<string, unknown>) {
    if (!editTarget) return;
    try {
      await updateMut.mutateAsync({
        clientId: selectedAppId,
        menuId: editTarget.id,
        data: {
          name: values.name as string,
          path: (values.path as string) || undefined,
          type: values.type as "directory" | "menu" | "button",
          sortOrder: Number(values.sortOrder ?? 0),
          status: Number(values.status ?? 1),
        } as unknown as UpdateSysMenuRequest,
      });
      setEditTarget(null);
      menusQ.refetch();
      toast.success(tr("menus.toastUpdated"));
    } catch (err) {
      toast.error(tr("common.updateFailed", { message: toApiError(err).message }));
    }
  }

  async function onMove(values: Record<string, unknown>) {
    if (!moveTarget) return;
    const parentId =
      values.parentId && values.parentId !== "" ? String(values.parentId) : undefined;
    try {
      await moveMut.mutateAsync({
        clientId: selectedAppId,
        menuId: moveTarget.id,
        data: { parentId },
      });
      setMoveTarget(null);
      menusQ.refetch();
      toast.success(tr("menus.toastMoved"));
    } catch (err) {
      toast.error(tr("common.moveFailed", { message: toApiError(err).message }));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync({ clientId: selectedAppId, menuId: deleteTarget.id });
      setDeleteTarget(null);
      menusQ.refetch();
      toast.success(tr("menus.toastDeleted"));
    } catch (err) {
      toast.error(tr("common.deleteFailed", { message: toApiError(err).message }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr("menus.title")}
        description={
          <>
            {tr("menus.currentApp")}{" "}
            <span className="font-semibold text-slate-700">{currentApp?.clientName ?? "—"}</span>{" "}
            <span className="font-mono text-xs text-slate-500">({currentApp?.clientId})</span>
          </>
        }
        actions={
          <div className="flex gap-2">
            <Select
              value={selectedAppCode}
              onValueChange={(code) => {
                const a = allApps.find((x) => x.clientId === code);
                if (a) {
                  setSelectedApp({ id: a.clientId, name: a.clientName });
                  router.push(`/admin/clients/${a.clientId}/menus`);
                }
              }}
            >
              <SelectTrigger className="w-64" data-testid="app-selector-trigger">
                <SelectValue placeholder={tr("common.selectApp")} />
              </SelectTrigger>
              <SelectContent>
                {allApps.map((a) => (
                  <SelectItem key={a.id} value={a.clientId} data-testid={`app-option-${a.id}`}>
                    {a.clientName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button data-fn="M04.F04.I02" onClick={() => setCreateOpen(true)}>
              {tr("menus.create")}
            </Button>
          </div>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderTree className="h-4 w-4 text-slate-500" />
            {tr("menus.treeTitle", { count: rowsForSelect.length })}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tr("common.name")}</TableHead>
                <TableHead>{tr("common.type")}</TableHead>
                <TableHead>{tr("common.status")}</TableHead>
                <TableHead className="text-right w-0">{tr("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TreeTable
                nodes={menuTree}
                getRowId={(m) => m.id}
                renderRow={(r, { depth, hasChildren, expanded, onToggle }) => (
                  <TableRow data-testid="menu-row" data-depth={depth}>
                    <TableCell>
                      <div
                        className="inline-flex items-center gap-1"
                        style={{ paddingLeft: `${depth * 16}px` }}
                      >
                        {hasChildren ? (
                          <button
                            type="button"
                            onClick={onToggle}
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            aria-label={expanded ? tr("common.collapse") : tr("common.expand")}
                            data-testid={`menu-toggle-${r.id}`}
                          >
                            <TreeToggleIcon expanded={expanded} />
                          </button>
                        ) : (
                          <span className="inline-block h-5 w-5 shrink-0" aria-hidden />
                        )}
                        <span className="font-medium">{menuName(r)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                        {/* 批 22（2026-11-07 人工测试反馈）：契约 directory/menu/button → 分组/页面/操作 */}
                        {r.type === "directory"
                          ? tr("menu.type.directory")
                          : r.type === "button"
                            ? tr("menu.type.button")
                            : tr("menu.type.menu")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                        {r.status === 0 ? tr("common.disable") : tr("common.enable")}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-1 whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M04.F04.I07"
                        onClick={() => setMoveTarget(r)}
                      >
                        {tr("common.move")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M04.F04.I04"
                        onClick={() => setEditTarget(r)}
                      >
                        {tr("common.edit")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M04.F04.I05"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setDeleteTarget(r)}
                      >
                        {tr("common.delete")}
                      </Button>
                    </TableCell>
                  </TableRow>
                )}
              />
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CrudDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title={tr("menus.createTitle")}
        fields={[...FIELDS, makeParentMenuField(rowsForSelect, undefined, tr)]}
        submitText={tr("common.create")}
        loading={createMut.isPending}
        onSubmit={onCreate}
      />

      <CrudDialog
        open={Boolean(editTarget)}
        onOpenChange={(o) => !o && setEditTarget(null)}
        title={tr("menus.editTitle")}
        fields={[...EDIT_FIELDS, makeParentMenuField(rowsForSelect, editTarget?.id, tr)]}
        initialValues={
          editTarget
            ? {
                name: menuName(editTarget),
                path: editTarget.path,
                type: editTarget.type,
                parentId: editTarget.parentId ?? "",
                sortOrder: editTarget.sortOrder,
                status: String(editTarget.status ?? 1),
              }
            : undefined
        }
        loading={updateMut.isPending}
        onSubmit={onUpdate}
      />

      <CrudDialog
        open={Boolean(moveTarget)}
        onOpenChange={(o) => !o && setMoveTarget(null)}
        title={tr("menus.moveTitle", { code: moveTarget ? menuCode(moveTarget) : "" })}
        description={tr("menus.moveDesc")}
        fields={[makeParentMenuField(rowsForSelect, moveTarget?.id, tr)]}
        submitText={tr("common.move")}
        loading={moveMut.isPending}
        initialValues={moveTarget ? { parentId: moveTarget.parentId ?? "" } : undefined}
        onSubmit={onMove}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={tr("menus.deleteTitle", { name: deleteTarget ? menuName(deleteTarget) : "" })}
        description={tr("menus.deleteDesc")}
        confirmText={tr("common.delete")}
        destructive
        loading={deleteMut.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
