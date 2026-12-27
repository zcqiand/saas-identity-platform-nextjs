// 内页六语切换（2026-12-27 Phase 1 内页波）——UI chrome 全量翻译，默认 zh-CN
// 保持既有中文文案断言与选择器不变；测试数据保持中文（方案 A）。
// 工程设施/文案面测试不挂功能 ID（登录 i18n 试点同款）。
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import TenantListPage from "../../src/app/tenants/page";
import { StatusBadge } from "../../src/components/app/status-badge";
import { buildNavItems } from "../../src/components/app/nav-items";
import { DEFAULT_LOCALE, setLocale, t } from "../../src/i18n";

beforeEach(() => {
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  document.documentElement.lang = "zh-CN";
});

afterEach(() => {
  setLocale(DEFAULT_LOCALE);
});

describe("内页六语切换（Phase 1 内页波）", () => {
  it("状态徽章默认 zh-CN 保持 启用/停用；切 en 后动态变更", async () => {
    const { rerender } = render(<StatusBadge status="active" />);
    expect(screen.getByText("启用")).toBeTruthy();
    act(() => setLocale("en"));
    await waitFor(() => expect(screen.getByText("Active")).toBeTruthy());
    expect(screen.queryByText("启用")).toBeNull();
    rerender(<StatusBadge status="suspended" />);
    expect(screen.getByText("Suspended")).toBeTruthy();
  });

  it("租户页在 en 下全量文案翻译（页标题/按钮/表头/徽章/弹窗字段）", async () => {
    setLocale("en");
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    expect(await screen.findByText("Tenant Maintenance")).toBeTruthy();
    expect(screen.getByText("New Tenant")).toBeTruthy();
    await screen.findAllByTestId("tenant-row");
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["", "Code", "Name", "Status", "Actions"]);
    // i18n B 案：语言副本行住 shared seeds-i18n/，seeds/ 保持 base 口径（active 2 / suspended 1）
    expect(screen.getAllByText("Active")).toHaveLength(2);
    expect(screen.getByText("Suspended")).toBeTruthy();
    fireEvent.click(screen.getByText("New Tenant"));
    const dlg = await screen.findByRole("dialog");
    expect(dlg.textContent).toContain("Code");
    expect(dlg.textContent).toContain("Create a new tenant account. Code and name must be unique.");
  });

  it("渲染后切语言：租户页无需重挂载即更新（订阅生效）", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findByText("租户维护");
    act(() => setLocale("en"));
    await waitFor(() => expect(screen.getByText("Tenant Maintenance")).toBeTruthy());
    expect(screen.getByText("New Tenant")).toBeTruthy();
  });

  it("侧边栏菜单构造器接受翻译函数：en 下分组与标签全英文", () => {
    setLocale("en");
    const items = buildNavItems("00000000-0000-0000-0000-000000000001", t);
    expect([...new Set(items.map((i) => i.group))]).toEqual([
      "User Management",
      "Tenant Management",
      "Application Management",
    ]);
    expect(items.map((i) => i.label)).toEqual([
      "Users",
      "Tenant Maintenance",
      "Tenant Applications",
      "Tenant Members",
      "Tenant Roles",
      "Applications",
      "Menus",
    ]);
  });
});
