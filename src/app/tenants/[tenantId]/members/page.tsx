"use client";

// M01.F01 — tenant-scoped 用户列表（CRUD）
// @entry M00.F02.I01 — 成员列表（本页表格，tenantMembersListTenantUsers）
// @entry M00.F02.I02 — 创建成员（「创建成员」弹窗，createTenantUser）

import { use, useState, useDeferredValue } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminUsersListSysUsers } from "@/api/endpoints/admin-users/admin-users";
import {
  tenantMembersChangeTenantUserStatus,
  useTenantMembersAssignTenantMemberRoles,
  useTenantMembersCreateTenantUser,
  useTenantMembersDeleteTenantUser,
  useTenantMembersListTenantUsers,
  useTenantMembersUpdateTenantUser,
} from "@/api/endpoints/tenant-members/tenant-members";
import { useTenantRolesListSysRoles } from "@/api/endpoints/tenant-roles/tenant-roles";
import type {
  CreateSysUserRequest,
  TenantMembersChangeTenantUserStatusBody,
  UpdateSysUserRequest,
} from "@/api/endpoints.schemas";

// ADR-0029 待裁决：shared tsp 把 members list 200 定义为嵌套 TenantMemberView
// {member,user,roles}，但 4 后端 + msw + contract-test（M96.F02.I10 仲裁）实际
// 契约是扁平 User（id/tenantId/username/email/status/roleIds/createdAt/updatedAt）。
// 页面按仲裁现实（扁平）读；shared 改判后此处随 gen-shared 一起调整。
interface MemberUserRow {
  id: string;
  tenantId: string;
  username: string;
  email: string;
  status: "active" | "suspended" | "archived" | "invited" | "disabled" | "revoked" | "expired";
  roleIds?: string[];
}

/** ADR-0029 双形态兼容：嵌套 TenantMemberView（aspnetcore）/扁平 User（msw/nextjs）统一归一化 */
function normalizeMemberRow(raw: unknown): MemberUserRow {
  const r = raw as Record<string, unknown>;
  if (r.member && r.user) {
    const member = r.member as { id: string; tenantId: string; status: MemberUserRow["status"] };
    const user = r.user as {
      id: string;
      username: string;
      email: string;
      status?: MemberUserRow["status"];
    };
    return {
      id: user.id ?? member.id,
      tenantId: member.tenantId as string,
      username: user.username,
      email: user.email,
      status: (member.status ?? user.status) as MemberUserRow["status"],
      roleIds: (r.roles as string[] | undefined) ?? [],
    };
  }
  return r as unknown as MemberUserRow;
}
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
import { StatusBadge } from "@/components/app/status-badge";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { CrudDialog, type FieldDef } from "@/components/app/crud-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

type Translate = ReturnType<typeof useI18n>["t"];

// 批 18（2026-11-05 人裁）：添加成员 = 搜索选人不建用户——FIELDS 表单删除
// （批 17 初始密码字段随之退役，本页不再创建 sys_user）。
// 编辑态表单：username 是身份字段不可改；password 只在创建时设置（契约 PATCH 仅 email，
// 密码变更走注册/重置流程，本页不提供）——都不进编辑表单
function makeEditFields(tr: Translate): FieldDef[] {
  return [
    { name: "email", label: tr("common.email"), required: true, placeholder: "alice@acme.io" },
    {
      name: "status",
      label: tr("common.status"),
      type: "select",
      required: true,
      // 2026-11-04 人工测试反馈（批 13）：成员状态只提供 启用/停用 两态
      defaultValue: "active",
      options: [
        { value: "active", label: tr("common.enable") },
        { value: "disabled", label: tr("common.disable") },
      ],
    },
  ];
}

// listSysUsers 候选行（契约 SysUser 无 password 字段）
interface CandidateUser {
  id: string;
  username: string;
  email?: string | null;
  status: string;
}

// 批 13：列表徽章只呈现 启用/停用 两态（存量 invited/suspended 等一并显示 停用；
// 契约枚举不动，纯展示面收敛）。批 24 simplify：7 键全同值 map 收敛为 status 归一
// （非 active 一律按 disabled 渲染），labels 只需覆盖 disabled→停用（默认是 已禁用）。

export default function UserListPage({ params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = use(params);
  const qc = useQueryClient();
  const { t } = useI18n();
  const EDIT_FIELDS = makeEditFields(t);
  // 2026-12-06 人裁：页面单标题——租户上下文复述副标题（「X 的所有成员」）退役，
  // 顶栏租户切换器已承载该信息；tenantQ 取名链随之整链退役。
  const usersQ = useTenantMembersListTenantUsers(tenantId);
  const rolesQ = useTenantRolesListSysRoles(tenantId, { clientId: "" } as never);
  const createMut = useTenantMembersCreateTenantUser();
  const updateMut = useTenantMembersUpdateTenantUser();
  const deleteMut = useTenantMembersDeleteTenantUser();
  const roleAssignMut = useTenantMembersAssignTenantMemberRoles();

  const [createOpen, setCreateOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [picked, setPicked] = useState<CandidateUser | null>(null);
  const [editTarget, setEditTarget] = useState<MemberUserRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MemberUserRow | null>(null);
  const [roleTarget, setRoleTarget] = useState<MemberUserRow | null>(null);

  // 批 24 simplify：搜索值防抖——逐键更新 queryKey 会让 listSysUsers 每键发一次请求
  // （useDeferredValue 让输入保持跟手，查询值在空闲帧合并后才变）。
  const deferredSearchQuery = useDeferredValue(searchQuery);

  // 批 18：候选 = 平台级用户模糊搜索（listSysUsers，username/email contains 大小写不敏感）
  const candidatesQ = useAdminUsersListSysUsers(
    { query: deferredSearchQuery || undefined, page: 0, pageSize: 20 },
    { query: { enabled: createOpen } },
  );

  // ADR-0029 双形态兼容：嵌套 TenantMemberView（aspnetcore）与扁平 User（msw/nextjs）都归一化
  const users = (usersQ.data?.data?.items ?? []).map(normalizeMemberRow);
  const candidates = (candidatesQ.data?.data?.items ?? []) as unknown as CandidateUser[];
  // 已在租户判定（username/email 任一命中，大小写不敏感）——列表页大小（≤20 行），
  // 直接重算比无效 memo（users 每渲染都是新数组，memo 永不命中）更诚实
  const memberKeys = new Set(
    users.flatMap((u) => [u.username.toLowerCase(), u.email?.toLowerCase()]),
  );
  const isMember = (c: CandidateUser) =>
    memberKeys.has(c.username.toLowerCase()) ||
    (!!c.email && memberKeys.has(c.email.toLowerCase()));
  // SysRole 契约：roleCode/roleName（不是 code/name）
  const roles = (rolesQ.data?.data?.items ?? []) as Array<{
    id: string;
    roleCode: string;
    roleName: string;
  }>;

  // 批 18：选中候选 → POST /members 挂关系（重建即复用语义，只传 username/email
  // ——本页不再创建 sys_user，无 password/status 可传）
  async function onPickConfirm() {
    if (!picked) return;
    try {
      await createMut.mutateAsync({
        tenantId,
        data: {
          username: picked.username,
          email: picked.email ?? undefined,
        } as unknown as CreateSysUserRequest,
      });
      closeCreateDialog();
      usersQ.refetch();
      toast.success(t("members.toastAdded"));
    } catch (err) {
      toast.error(t("common.addFailed", { message: toApiError(err).message }));
    }
  }

  function closeCreateDialog() {
    setCreateOpen(false);
    setSearchQuery("");
    setPicked(null);
  }

  // I06 邀请成员 2026-11-04 人裁退役：本仓不再提供邀请入口（mirror 行已标废弃）；
  // invited 枚举仍被 /status 专职端点与存量数据保留，但本页表单只提供 启用/停用 两态。

  async function onUpdate(values: Record<string, unknown>) {
    if (!editTarget) return;
    try {
      // 5.13-①（2026-09-20 人裁）：email 走 PATCH（契约 UpdateSysUserRequest 已无 status），
      // status 走专职 /status 端点（与 react UserListPage 同款双通道）。
      await updateMut.mutateAsync({
        tenantId,
        userId: editTarget.id,
        data: { email: values.email as string } as UpdateSysUserRequest,
      });
      const nextStatus = values.status as MemberUserRow["status"];
      if (nextStatus && nextStatus !== editTarget.status) {
        await tenantMembersChangeTenantUserStatus(tenantId, editTarget.id, {
          status: nextStatus as TenantMembersChangeTenantUserStatusBody["status"],
        });
      }
      setEditTarget(null);
      usersQ.refetch();
      toast.success(t("members.toastUpdated"));
    } catch (err) {
      toast.error(t("common.updateFailed", { message: toApiError(err).message }));
    }
  }

  async function onAssignRoles(values: Record<string, unknown>) {
    if (!roleTarget) return;
    const roleIds = Array.isArray(values.roleIds) ? (values.roleIds as string[]) : [];
    try {
      await roleAssignMut.mutateAsync({
        tenantId,
        userId: roleTarget.id,
        data: { roleIds },
      });
      setRoleTarget(null);
      usersQ.refetch();
      toast.success(t("members.toastRolesAssigned"));
    } catch (err) {
      toast.error(t("common.roleAssignFailed", { message: toApiError(err).message }));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync({ tenantId, userId: deleteTarget.id });
      setDeleteTarget(null);
      usersQ.refetch();
      toast.success(t("members.toastRemoved"));
    } catch (err) {
      toast.error(t("common.removeFailed", { message: toApiError(err).message }));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("members.title")}
        actions={
          <>
            <Button data-fn="M01.F04.I03" onClick={() => setCreateOpen(true)}>
              {t("members.add")}
            </Button>
          </>
        }
      />
      <Card>
        <CardContent className="px-0">
          {usersQ.isPending ? (
            <LoadingState />
          ) : users.length === 0 ? (
            <EmptyState
              title={t("members.emptyTitle")}
              description={t("members.emptyDescription")}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("common.username")}</TableHead>
                  <TableHead>{t("common.email")}</TableHead>
                  <TableHead>{t("common.status")}</TableHead>
                  <TableHead>{t("common.role")}</TableHead>
                  <TableHead className="text-right">{t("common.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} data-testid="user-row">
                    <TableCell className="font-medium">{u.username}</TableCell>
                    <TableCell className="text-slate-500">{u.email}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={u.status === "active" ? "active" : "disabled"}
                        labels={{ disabled: t("status.disabledShort") }}
                      />
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-slate-500">
                        {t("common.itemsCount", { count: (u.roleIds ?? []).length })}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M01.F02.I01"
                        onClick={() => setRoleTarget(u)}
                      >
                        {t("members.assignRole")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M00.F02.I04"
                        onClick={() => setEditTarget(u)}
                      >
                        {t("common.edit")}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        data-fn="M00.F02.I05"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setDeleteTarget(u)}
                      >
                        {t("members.remove")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 批 18（2026-11-05 人裁）：添加成员 = 搜索选人，不创建用户——
          搜索框（username/email contains）+ 候选列表（已在租户置灰）+ 确认挂关系 */}
      <Dialog
        open={createOpen}
        onOpenChange={(o) => {
          if (o) setCreateOpen(true);
          else closeCreateDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("members.add")}</DialogTitle>
            <DialogDescription>{t("members.addDesc")}</DialogDescription>
          </DialogHeader>
          <Input
            data-testid="member-search-input"
            placeholder={t("members.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPicked(null);
            }}
          />
          <div className="max-h-64 overflow-y-auto rounded border" data-testid="member-search-list">
            {candidatesQ.isPending ? (
              <p className="p-3 text-sm text-slate-500">{t("members.searching")}</p>
            ) : candidates.length === 0 ? (
              <p className="p-3 text-sm text-slate-500">{t("members.noMatch")}</p>
            ) : (
              candidates.map((c) => {
                const inTenant = isMember(c);
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-testid={`member-search-option[${c.id}]`}
                    disabled={inTenant}
                    onClick={() => setPicked(c)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm ${
                      picked?.id === c.id ? "bg-primary/10" : "hover:bg-muted"
                    } ${inTenant ? "cursor-not-allowed opacity-50" : ""}`}
                  >
                    <span>
                      <span className="font-medium">{c.username}</span>
                      <span className="ml-2 text-xs text-slate-500">{c.email}</span>
                    </span>
                    {inTenant && (
                      <span className="text-xs text-amber-600">{t("members.alreadyInTenant")}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeCreateDialog}>
              {t("common.cancel")}
            </Button>
            <Button
              data-fn="M01.F04.I03"
              data-testid="member-pick-confirm"
              disabled={!picked || createMut.isPending}
              onClick={onPickConfirm}
            >
              {createMut.isPending ? t("common.adding") : t("common.add")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CrudDialog
        open={Boolean(editTarget)}
        onOpenChange={(o) => !o && setEditTarget(null)}
        title={t("members.editTitle")}
        fields={EDIT_FIELDS}
        initialValues={
          editTarget ? { email: editTarget.email, status: editTarget.status } : undefined
        }
        loading={updateMut.isPending}
        onSubmit={onUpdate}
      />

      <CrudDialog
        open={Boolean(roleTarget)}
        onOpenChange={(o) => !o && setRoleTarget(null)}
        title={t("members.assignTitle", { username: roleTarget?.username ?? "" })}
        fields={[
          {
            name: "roleIds",
            label: t("members.rolesField"),
            type: "select",
            // 2026-11-04 人工测试反馈（批 11）：选项只显示角色名称，不显示角色代码
            options: roles.map((r) => ({ value: r.id, label: r.roleName })),
          },
        ]}
        submitText={t("members.saveRoles")}
        loading={roleAssignMut.isPending}
        initialValues={roleTarget ? { roleIds: roleTarget.roleIds ?? [] } : undefined}
        renderField={(_field, value, onChange) => (
          <div className="space-y-1 max-h-48 overflow-y-auto border rounded p-2">
            {roles.map((r) => {
              const checked = Array.isArray(value) && value.includes(r.id);
              return (
                <label key={r.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const next = new Set(Array.isArray(value) ? (value as string[]) : []);
                      if (e.target.checked) next.add(r.id);
                      else next.delete(r.id);
                      onChange(Array.from(next));
                    }}
                  />
                  {/* 批 11：只显角色名称（roleCode 不再拼接显示） */}
                  <span>{r.roleName}</span>
                </label>
              );
            })}
          </div>
        )}
        onSubmit={onAssignRoles}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={t("members.removeTitle", { name: deleteTarget?.username ?? "" })}
        description={t("members.removeDesc")}
        confirmText={t("members.removeConfirm")}
        destructive
        loading={deleteMut.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
