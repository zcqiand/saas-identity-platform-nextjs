// AppShell — top bar with breadcrumbs + left sidebar + main content.
//
// Next.js App Router 版本：children prop 替代 React Router <Outlet />。
// Sidebar links with `:tenantId` placeholder are dynamically substituted with
// `selectedTenantId` (from SelectionContext). This way clicking "租户成员" while
// tenant = globex goes to `/tenants/globex/members`, not literal `/tenants/:tenantId/members`.

"use client";

import { useMemo, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";
import { buildNavItems, buildPathSegmentLabels } from "./nav-items";
import { TenantSwitcher } from "@/components/tenant-switcher";
import { AppSwitcher } from "@/components/app-switcher";
import { UserMenu } from "@/components/user-menu";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { useTenant } from "@/state/tenant-context";
import { useSelection } from "@/state/selection-context";
import { useI18n } from "@/i18n/use-i18n";
import type { t as translateFn } from "@/i18n";

interface Crumb {
  label: string;
  to: string;
  icon?: ReactNode;
  hint?: string;
}

// 面包屑（2026-11-04 人工测试反馈第二批：不要租户名——直接 首页 > 一级菜单 > 二级菜单，
// 标签与侧边栏菜单同源）。参数段跳过不渲染：tenants 后的租户段、clients 后的
// clientId 段——它们是路由参数不是菜单，原样显示反而是噪音。
function useBreadcrumbs(pathname: string, translate: typeof translateFn): Crumb[] {
  const home = translate("breadcrumb.home");
  const segmentLabels = buildPathSegmentLabels(translate);
  if (pathname === "/tenants" || pathname === "/") {
    return [{ label: home, to: "/tenants", icon: <Home className="h-3.5 w-3.5" /> }];
  }
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Crumb[] = [{ label: home, to: "/tenants", icon: <Home className="h-3.5 w-3.5" /> }];
  let path = "";
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const prev = i > 0 ? segments[i - 1] : null;
    path += "/" + seg;
    if (seg === "tenants" || prev === "tenants" || prev === "clients") continue;
    // 批 14（2026-11-04 人工测试反馈）：角色下钻页只要 首页 > 租户角色——
    // roles 后的 roleId 参数段与 menus 段都不出现
    if (prev === "roles" || (seg === "menus" && segments[i - 2] === "roles")) continue;
    crumbs.push({ label: segmentLabels[seg] ?? seg, to: path });
  }
  return crumbs;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentTenantId, logout } = useTenant();
  const { selectedTenant } = useSelection();
  const { locale, t } = useI18n();
  const tenantForNav =
    selectedTenant.id ?? currentTenantId ?? "00000000-0000-0000-0000-000000000001";
  const crumbs = useBreadcrumbs(pathname, t);

  const navItems = useMemo(() => buildNavItems(tenantForNav, t), [tenantForNav, locale, t]);

  async function onLogout() {
    await logout();
    router.push("/login");
  }

  // 登出入口（2026-11-04 人工测试反馈：独立登出按钮改为 用户菜单——图标+用户名，
  // 下拉内含登出；见 components/user-menu.tsx）
  // 1.A⑯（2026-12-09 人裁）：BackendBadge 切换器只放登录界面，内页挂载已撤
  //（涉及授权面收敛）。

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <Toaster />
      <SidebarNav items={navItems} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <nav className="flex items-center gap-1 text-sm" aria-label="breadcrumb">
            {crumbs.map((c, i) => {
              const isLast = i === crumbs.length - 1;
              return (
                <div key={c.to} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                  {isLast ? (
                    <span className="flex items-center gap-1.5 text-slate-900 font-medium">
                      {c.icon}
                      {c.label}
                      {c.hint && (
                        <span className="text-slate-400 font-mono text-xs">({c.hint})</span>
                      )}
                    </span>
                  ) : (
                    <Link
                      href={c.to}
                      className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      {c.icon}
                      {c.label}
                      {c.hint && (
                        <span className="text-slate-400 font-mono text-xs">({c.hint})</span>
                      )}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            {currentTenantId && (
              <>
                <TenantSwitcher />
                {/* 2026-11-04 人工测试反馈：租户切换器右侧加应用下拉框 */}
                <AppSwitcher />
              </>
            )}
            {/* 2026-11-04 人工测试反馈：登出收进用户菜单（图标+用户名下拉） */}
            <UserMenu onLogout={onLogout} />
          </div>
        </header>
        <Separator />
        <main className="flex-1 overflow-auto">
          <div className="max-w-6xl mx-auto p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
