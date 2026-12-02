// M00.F02.I03 — 切换租户
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import { TenantSwitcher } from "../../src/components/tenant-switcher";
import { tenants } from "../../../saas-identity-platform-shared/seeds";

// 全局桩 meListMyTenants 返回空列表（下拉无项可断言）——本文件覆盖为种子租户全量
vi.mock("@/api/endpoints/me/me", async (importOriginal) => {
  const mod = await importOriginal<typeof import("../../src/api/endpoints/me/me")>();
  return {
    ...mod,
    meListMyTenants: async () => ({
      data: tenants.map((t, i) => ({ id: `m-${i}`, tenantId: t.id, status: "active" })),
    }),
  };
});

describe("M00.F02.I03 当前用户跨租户切换", () => {
  it("渲染 TenantSwitcher 触发按钮挂 data-fn=M00.F02.I03", async () => {
    render(
      <TestProviders>
        <TenantSwitcher />
      </TestProviders>,
    );
    await waitFor(() => {
      const trigger = screen.getByTestId("tenant-switcher");
      expect(trigger).toBeTruthy();
      expect(trigger.getAttribute("data-fn")).toBe("M00.F02.I03");
    });
  });

  // 2026-11-04 人工测试反馈（第三批）：下拉项只显示租户名，不显示 tenantKey 代码
  it("租户下拉项只显示名称，不显示 tenantKey 代码行", async () => {
    render(
      <TestProviders>
        <TenantSwitcher />
      </TestProviders>,
    );
    const trigger = screen.getByTestId("tenant-switcher");
    fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" });
    const options = await screen.findAllByTestId("tenant-option");
    expect(options.length).toBeGreaterThan(0);
    for (const opt of options) {
      expect(opt.querySelector('[data-testid="tenant-option-code"]')).toBeNull();
      const name = opt.querySelector('[data-testid="tenant-option-name"]')!.textContent!;
      expect(opt.textContent!.trim()).toBe(name);
    }
  });
});
