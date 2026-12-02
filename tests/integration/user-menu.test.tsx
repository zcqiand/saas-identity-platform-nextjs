// UserMenu — 顶部栏用户菜单（2026-11-04 人工测试反馈：图标+用户名，登出收进下拉菜单）
// 用户名源 = 登录会话（TenantProvider user.username，登录响应权威携带）。
// 2026-11-04 人工测试反馈「明明登录的显示未登录」：meWhoami 契约 CurrentUser 无
// username 字段（只有 id/email/memberships/currentTenantId），读它是映射漂移——
// 本文件 whoami 桩刻意对齐真契约（无 username），防桩比真多字段造成假绿。
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestProviders, openDropdownMenu } from "../state-helpers";
import { AppShell } from "../../src/components/app/app-shell";

// 本文件桩：只覆盖渲染树用到的两个 hook；whoami 返回真契约形状（无 username）
vi.mock("@/api/endpoints", () => {
  const ok = <T,>(data: T) => ({
    data,
    isPending: false,
    isLoading: false,
    refetch: async () => ({ data }) as never,
  });
  return {
    useAdminClientsListClients: () =>
      ok({
        data: {
          items: [
            { id: "a1", clientId: "lab-management", clientName: "实验室管理" },
            { id: "a2", clientId: "erp", clientName: "ERP" },
            { id: "a3", clientId: "crm", clientName: "CRM" },
            { id: "a4", clientId: "saas-console", clientName: "控制台" },
          ],
        },
      }),
    useMeWhoami: () => ok({ data: { id: "u1", email: "alice@acme.io", memberships: [] } }),
  };
});

function renderShell() {
  return render(
    <TestProviders>
      <AppShell>
        <div />
      </AppShell>
    </TestProviders>,
  );
}

// Radix DropdownMenu 开菜单手势批 24 simplify 收敛到 state-helpers.openDropdownMenu
const openMenu = openDropdownMenu;

describe("UserMenu 顶部栏用户菜单", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(
      "saas.tenant",
      JSON.stringify({
        currentTenantId: "00000000-0000-0000-0000-000000000001",
        tenantCode: "acme",
        accessToken: "mock-jwt-alice",
        refreshToken: "mock-refresh",
        user: { id: "u1", username: "alice", email: "alice@acme.io" },
      }),
    );
  });

  it("头部渲染用户菜单触发器（图标+会话用户名），不再有独立登出按钮", async () => {
    renderShell();
    const trigger = await screen.findByTestId("user-menu-trigger");
    expect(trigger.textContent).toContain("alice");
    expect(trigger.textContent).not.toContain("未登录");
    expect(screen.queryByTestId("logout-btn")).toBeNull();
  });

  it("点开下拉含登出项（登出功能收进菜单）", async () => {
    renderShell();
    const trigger = await screen.findByTestId("user-menu-trigger");
    openMenu(trigger);
    expect(await screen.findByTestId("user-menu-logout")).toBeTruthy();
  });

  // 样式面：触发器 chip 化——与租户 chip 同款 outline（背景+边框+边距），
  // 裸 ghost 文本与租户 chip 并排观感突兀（2026-11-18 用户截图裁定，
  // lab nextjs app-shell 同批同改）。
  it("用户菜单触发器 chip 化：outline（背景+边框），不再裸 ghost 文本", async () => {
    renderShell();
    const trigger = await screen.findByTestId("user-menu-trigger");
    expect(trigger.className).toContain("border");
    expect(trigger.className).toContain("bg-background");
  });
});
