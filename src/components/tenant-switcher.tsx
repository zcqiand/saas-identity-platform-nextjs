"use client";

// TenantSwitcher — 顶部栏右侧 Dropdown，切换当前用户可访问的租户。
// M00.F02.I03 / M01.F03.I02（2026-09-11 接真 API，E2E REQ-2026-004）：
// @entry M01.F03.I01 — 列出我的租户成员关系（GET /me/tenants 渲染切换菜单）
// 成员关系 GET /me/tenants（TenantMember[]，契约无租户名）；
// 显示名 join 平台租户列表（管理控制台自身页面数据源，复用同一 query key 缓存）；
// 切换 POST /me/tenants/:id/switch → 新 token 落 session → 进该租户工作区。

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Building2, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTenant } from "@/state/tenant-context";
import { meListMyTenants, meSwitchTenant } from "@/api/endpoints/me/me";
import { adminTenantsListTenants } from "@/api/endpoints/admin-tenants/admin-tenants";
import { toApiError } from "@/api/http-client";
import { toast } from "sonner";
import { useI18n } from "@/i18n/use-i18n";

export function TenantSwitcher() {
  const { currentTenantId, setTenant } = useTenant();
  const router = useRouter();
  const qc = useQueryClient();
  const { t } = useI18n();

  const membershipsQ = useQuery({
    queryKey: ["meListMyTenants"],
    queryFn: async () => (await meListMyTenants({ clientId: "" })).data,
  });
  const tenantsQ = useQuery({
    queryKey: ["adminTenantsListTenants"],
    queryFn: async () => (await adminTenantsListTenants()).data.items,
  });

  const memberships = membershipsQ.data ?? [];
  const nameById = new Map((tenantsQ.data ?? []).map((t) => [t.id, t.name]));

  const current = memberships.find((m) => m.tenantId === currentTenantId);

  async function onSwitch(tenantId: string) {
    try {
      const res = await meSwitchTenant(tenantId, { clientId: "" });
      setTenant(tenantId, null, res.data.accessToken);
      void qc.invalidateQueries(); // 租户切换后列表数据全部失效
      router.push(`/tenants/${tenantId}/members`);
    } catch (err) {
      const apiErr = toApiError(err);
      toast.error(
        apiErr.status === 404
          ? t("common.tenantNotFound")
          : t("common.switchFailed", { message: apiErr.message }),
      );
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          data-testid="tenant-switcher"
          data-fn="M00.F02.I03"
        >
          <Building2 className="h-4 w-4 text-slate-500" />
          <span className="font-medium">
            {current ? (nameById.get(current.tenantId) ?? "…") : t("common.selectTenant")}
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 text-slate-400" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>{t("common.switchTenant")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {memberships
          .filter((m) => m.status !== "disabled")
          .map((m) => (
            <DropdownMenuItem
              key={m.id}
              data-testid="tenant-option"
              onSelect={() => void onSwitch(m.tenantId)}
              className="cursor-pointer"
            >
              <Building2 className="h-4 w-4 mr-2 text-slate-500" />
              {/* 2026-11-04 人工测试反馈：下拉项只显示名称，不显示代码 */}
              <span className="font-medium" data-testid="tenant-option-name">
                {nameById.get(m.tenantId) ?? m.tenantId.slice(0, 8)}
              </span>
            </DropdownMenuItem>
          ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
