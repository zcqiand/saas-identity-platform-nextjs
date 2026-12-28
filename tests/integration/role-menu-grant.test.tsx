// M09 — 角色菜单授权页（批 14/15/19/20 人工测试反馈）
// 批 14：页头描述 = 角色 角色名称（代码），不再显示 roleId UUID 前缀
// 批 15：菜单树形显示（不再逐 app 平铺 Card）
// 批 19：页内「选择应用」下拉移除
// 批 20（2026-11-07）：显示**当前应用**（头部应用切换器选中项）的菜单；当前授权摘要卡片删除
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TestProviders, queryResult, mutStub } from "../state-helpers";
import RoleMenuGrantPage from "../../src/app/tenants/[tenantId]/roles/[roleId]/menus/page";

// 2026-12-28 人裁 erp/crm 剔除：种子仅剩 lab-management（28 项菜单）与
// saas-console（0 项）两应用——切应用用例改锚 saas-console 空态。
const APPS = [
  { id: "a1", clientId: "lab-management", clientName: "Lab 管理端" },
  { id: "a2", clientId: "saas-console", clientName: "SaaS 控制台" },
];

const MENUS_BY_APP: Record<string, Array<Record<string, unknown>>> = {
  "lab-management": [
    { id: "m-lab-1", title: "系统管理", path: "/sys", parentId: "", sortOrder: 1 },
    { id: "m-lab-2", title: "用户管理", path: "/sys/users", parentId: "m-lab-1", sortOrder: 1 },
    { id: "m-lab-3", title: "角色管理", path: "/sys/roles", parentId: "m-lab-1", sortOrder: 2 },
  ],
  "saas-console": [],
};

const ROLE = { id: "r1", roleCode: "admin", roleName: "租户管理员" };

vi.mock("@/api/endpoints/admin-clients/admin-clients", () => ({
  useAdminClientsListClients: () => queryResult({ data: { items: APPS } }),
}));
vi.mock("@/api/endpoints/client-menus/client-menus", () => ({
  clientMenusListSysMenus: vi.fn(async (clientId: string) => ({
    data: MENUS_BY_APP[clientId] ?? [],
  })),
}));
vi.mock("@/api/endpoints/tenant-role-menus/tenant-role-menus", () => ({
  // orval hook 返回 AxiosResponse：queryResult 参数即 response，data.data 才是载荷
  useTenantRoleMenusListSysRoleMenus: () => queryResult({ data: { menuIds: ["m-lab-1"] } }),
  useTenantRoleMenusSetSysRoleMenus: () => mutStub(),
}));
vi.mock("@/api/endpoints/tenant-roles/tenant-roles", () => ({
  useTenantRolesGetSysRole: () => queryResult({ data: ROLE }),
}));

function makeParams() {
  // setup.ts 的 react use 桩是恒等函数（不拆 Promise）——params 必须传已解析对象
  return {
    tenantId: "00000000-0000-0000-0000-000000000001",
    roleId: "abcdef12-3456-7890-abcd-ef1234567890",
  } as unknown as Parameters<typeof RoleMenuGrantPage>[0]["params"];
}

function renderPage() {
  return render(
    <TestProviders>
      <RoleMenuGrantPage params={makeParams()} />
    </TestProviders>,
  );
}

describe("角色菜单授权（批 14/15）", () => {
  // 批 14：描述 = 角色 角色名称（代码）；不出 UUID 前缀，不再渲染租户段
  it("页头描述显示 角色 租户管理员（admin），不出 roleId 与租户段", async () => {
    renderPage();
    await screen.findByText("角色菜单授权");
    expect(screen.getByText("（admin）")).toBeTruthy();
    expect(screen.getByText("租户管理员").textContent).toContain("租户管理员");
    expect(screen.queryByText(/abcdef12/)).toBeNull();
  });

  // 批 20：显示当前应用（头部应用切换器选中项，默认 lab-management）的菜单；
  // 当前授权摘要卡片删除
  it("只显示当前应用的菜单，无授权摘要卡片", async () => {
    renderPage();
    expect(screen.queryByTestId("role-grant-app-select")).toBeNull();
    const rows = await screen.findAllByTestId("menu-grant-row");
    expect(rows).toHaveLength(3); // lab 3；无菜单应用不混入
    expect(screen.getByText("系统管理")).toBeTruthy();
    expect(screen.queryByText("ERP菜单")).toBeNull();
    expect(screen.queryByText("当前授权摘要")).toBeNull();
  });

  // 批 15：菜单树形显示——父在前、子缩进（data-depth）
  it("菜单按树形渲染：系统管理 depth 0，子菜单 depth 1 且排其后", async () => {
    renderPage();
    const rows = await screen.findAllByTestId("menu-grant-row");
    expect(rows[0]!.getAttribute("data-depth")).toBe("0");
    expect(rows[0]!.textContent).toContain("系统管理");
    expect(rows[1]!.getAttribute("data-depth")).toBe("1");
    expect(rows[1]!.textContent).toContain("用户管理");
    expect(rows[2]!.getAttribute("data-depth")).toBe("1");
    expect(rows[2]!.textContent).toContain("角色管理");
  });

  // 批 20：头部应用切换器选中项即数据源——2026-12-28 人裁 erp/crm 剔除后
  // 切应用用例改锚 saas-console（种子无菜单）空态。
  it("跟随头部应用切换器：选中 saas-console 时渲染暂无菜单空态", async () => {
    window.localStorage.setItem(
      "saas.selected.app",
      JSON.stringify({ id: "saas-console", name: "SaaS 控制台" }),
    );
    try {
      renderPage();
      expect(await screen.findByText("暂无菜单")).toBeTruthy();
      expect(screen.queryByText("系统管理")).toBeNull();
      expect(screen.queryAllByTestId("menu-grant-row")).toHaveLength(0);
      expect(screen.getByText("SaaS 控制台")).toBeTruthy();
    } finally {
      window.localStorage.clear();
    }
  });

  // 已授权勾选保持：granted 集合中的菜单行 checkbox 选中
  it("已授权菜单（m-lab-1）checkbox 勾选", async () => {
    renderPage();
    const rows = await screen.findAllByTestId("menu-grant-row");
    const checkbox = rows[0]!.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
    const child = rows[1]!.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(child.checked).toBe(false);
  });

  // 覆盖式 useEffect 初始化缺陷钉面（2026-12-06 人裁 bug 修复，CI run 47539099788
  // 超时例同根）：清空后授权数据（重）到达不得冲掉用户编辑。hook 桩每渲染给新
  // data 引用（=数据到达的确定性模拟），点击引发的重渲染上现覆盖式 effect 即把
  // 清空冲回 保存 (1)。修复=dirty 守卫。
  it("清空后授权数据（重）到达不冲掉用户清空", async () => {
    renderPage();
    await screen.findAllByTestId("menu-grant-row");
    const clearBtn = screen
      .getAllByRole("button")
      .find((b) => b.getAttribute("data-fn") === "M00.F04.I04") as HTMLElement;
    const saveBtn = () =>
      screen
        .getAllByRole("button")
        .find((b) => b.getAttribute("data-fn") === "M00.F04.I03") as HTMLElement;
    fireEvent.click(clearBtn);
    await waitFor(() => {
      expect(saveBtn().textContent).toBe("保存 (0)");
    });
  });
});
