// AppShell 面包屑 — 段名映射（公共源 = nav 菜单定义推导）
// 2026-11-04 人工测试反馈：面包屑裸段名（members/应用）→ 一律用菜单级公共标签
// （首页 / 租户名 / 二级菜单标签），映射做成公共（nav-items 导出），不再页内散落。
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import { AppShell } from "../../src/components/app/app-shell";

const { state } = vi.hoisted(() => ({
  state: { pathname: "/tenants/00000000-0000-0000-0000-000000000001/members" },
}));

// 覆盖 setup.ts 的全局 next/navigation 桩：pathname 可按用例切换
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => state.pathname,
  useSearchParams: () => new URLSearchParams(),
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

describe("AppShell 面包屑", () => {
  beforeEach(() => {
    state.pathname = "/tenants/00000000-0000-0000-0000-000000000001/members";
  });

  // 2026-11-04 人工测试反馈（第二批）：面包屑不含租户名——直接 首页 > 一级菜单 > 二级菜单
  it("members 页显示 首页 > 租户成员，不出租户名与裸段名", () => {
    renderShell();
    const nav = screen.getByLabelText("breadcrumb");
    expect(nav.textContent).toContain("首页");
    expect(nav.textContent).toContain("租户成员");
    expect(nav.textContent).not.toMatch(/members/);
    expect(nav.textContent).not.toContain("ACME Corp");
  });

  // 2026-11-04 人工测试反馈：应用 → 租户应用；标签与侧边栏二级菜单同源（公共映射）
  it("applications 页显示 首页 > 租户应用（与侧边栏菜单同源）", () => {
    state.pathname = "/tenants/00000000-0000-0000-0000-000000000001/applications";
    renderShell();
    const nav = screen.getByLabelText("breadcrumb");
    expect(nav.textContent).toContain("首页");
    expect(nav.textContent!.trim().endsWith("租户应用")).toBe(true);
    expect(nav.textContent).not.toContain("ACME Corp");
  });

  // 2026-11-04 人工测试反馈（批 14）：角色下钻页只要 首页 > 租户角色
  // （roleId 参数段与菜单管理都不出现）
  it("角色下钻页只要 首页 > 租户角色，不出 roleId 与 菜单管理", () => {
    state.pathname = "/tenants/00000000-0000-0000-0000-000000000001/roles/abc123/menus";
    renderShell();
    const nav = screen.getByLabelText("breadcrumb");
    expect(nav.textContent).toContain("首页");
    expect(nav.textContent).toContain("租户角色");
    expect(nav.textContent).not.toContain("abc123");
    expect(nav.textContent).not.toContain("菜单管理");
  });
});
