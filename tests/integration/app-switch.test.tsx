// AppSwitcher — 顶部栏应用下拉（2026-11-04 人工测试反馈：租户切换器右侧加应用下拉框）
// 数据源 = adminClientsListClients（平台应用，与租户应用/应用维护页同源）；
// 选中态落 SelectionContext.selectedApp（localStorage saas.selected.app 持久化）。
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TestProviders, openDropdownMenu, queryResult } from "../state-helpers";
import { AppShell } from "../../src/components/app/app-shell";
import { apps } from "../../../saas-identity-platform-shared/seeds";

// 批 24 simplify：AppSwitcher 数据源 barrel → 真源 tag 模块（ADR-0012 同款），
// setup.ts 全局桩只盖 barrel，真源路径须本文件补 mock，否则下拉恒空。
vi.mock("@/api/endpoints/admin-clients/admin-clients", () => ({
  useAdminClientsListClients: () =>
    queryResult({ data: { items: apps, page: 1, pageSize: apps.length, total: apps.length } }),
}));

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

describe("AppSwitcher 顶部栏应用下拉", () => {
  beforeEach(() => {
    // AppShell 头部切换器挂 `currentTenantId &&` 下——先种会话态（清掉选择态，
    // app-switcher 选中名走「选择应用」缺省分支）
    window.localStorage.clear();
    window.localStorage.setItem(
      "saas.tenant",
      JSON.stringify({
        currentTenantId: "00000000-0000-0000-0000-000000000001",
        tenantCode: "acme",
        accessToken: "mock-jwt-alice",
        refreshToken: "mock-refresh",
        user: { id: "u1", username: "alice" },
      }),
    );
  });

  it("头部渲染应用切换器，位于租户切换器之后", async () => {
    renderShell();
    await waitFor(() => {
      expect(screen.getByTestId("tenant-switcher")).toBeTruthy();
      expect(screen.getByTestId("app-switcher")).toBeTruthy();
    });
    const tenant = screen.getByTestId("tenant-switcher");
    const app = screen.getByTestId("app-switcher");
    // 兄弟顺序：租户在前，应用在后（compareDocumentPosition：app 在 tenant 之后）
    expect(tenant.compareDocumentPosition(app) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("点开列出平台应用（种子 2 个：2026-12-28 人裁 erp/crm 剔除），点选后触发文案切到该应用名", async () => {
    renderShell();
    const trigger = await screen.findByTestId("app-switcher");
    openMenu(trigger);
    const options = await screen.findAllByTestId("app-option");
    expect(options.length).toBe(2);
    const firstName = options[0]!.querySelector('[data-testid="app-option-name"]')!.textContent!;
    fireEvent.click(options[0]!);
    await waitFor(() => {
      expect(trigger.textContent).toContain(firstName);
    });
  });

  // 2026-11-04 人工测试反馈（第三批）：下拉项只显示名称，不显示代码
  it("应用下拉项只显示名称，不显示 clientId 代码", async () => {
    renderShell();
    const trigger = await screen.findByTestId("app-switcher");
    openMenu(trigger);
    const options = await screen.findAllByTestId("app-option");
    for (const opt of options) {
      const name = opt.querySelector('[data-testid="app-option-name"]')!.textContent!;
      expect(opt.textContent!.trim()).toBe(name);
    }
  });

  it("点选后 selectedApp 落 localStorage（saas.selected.app）", async () => {
    renderShell();
    const trigger = await screen.findByTestId("app-switcher");
    openMenu(trigger);
    const options = await screen.findAllByTestId("app-option");
    fireEvent.click(options[1]!);
    await waitFor(() => {
      const raw = window.localStorage.getItem("saas.selected.app");
      expect(raw).toBeTruthy();
      const sel = JSON.parse(raw!) as { id: string; name: string };
      expect(sel.id.length).toBeGreaterThan(0);
    });
  });
});
