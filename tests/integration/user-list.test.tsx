// M01.F01 — tenant-scoped 用户列表
// 页面对齐 roles 页先例：import 直连真源 tag 模块（tenant-members / tenant-roles），
// 禁止回流 endpoints.ts legacy 死桩（死桩恒返空数组 = 列表页恒空白，浏览器可见而单测不可见）。
// 本测试 mock 真源模块供数据、legacy 死桩显式清空 —— 页面若还挂死桩，此处必红。
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TestProviders, queryResult } from "../state-helpers";
import UserListPage from "../../src/app/tenants/[tenantId]/members/page";

const USERS = [
  {
    id: "u1",
    tenantId: "t1",
    username: "alice",
    email: "alice@acme.io",
    status: "active",
    roleIds: ["r1"],
  },
  {
    id: "u2",
    tenantId: "t1",
    username: "bob",
    email: "bob@acme.io",
    status: "active",
    roleIds: ["r2"],
  },
  {
    id: "u3",
    tenantId: "t1",
    username: "carol",
    email: "carol@acme.io",
    status: "invited",
    roleIds: [],
  },
];
const ROLES = [
  // SysRole 真契约键 = roleCode/roleName（2026-11-04 批 11 对齐；原 code/name 是错的）
  { id: "r1", roleCode: "admin", roleName: "租户管理员" },
  { id: "r2", roleCode: "member", roleName: "成员" },
];

// 批 18：createMut 提交 payload 捕获（picker 测试断言 {username, email} 无 password）
const h = vi.hoisted(() => ({
  createCalls: [] as Array<{ tenantId: string; data: Record<string, unknown> }>,
}));

// queryResult 批 24 simplify 收敛到 state-helpers；mutStub 本文件定制（捕获 createCalls）保留
function mutStub() {
  return {
    mutate: () => {},
    mutateAsync: async (args?: { tenantId?: string; data?: Record<string, unknown> }) => {
      if (args?.data) h.createCalls.push({ tenantId: args.tenantId ?? "", data: args.data });
      return { data: {} };
    },
    isPending: false,
    reset: () => {},
  };
}

vi.mock("@/api/endpoints/tenant-members/tenant-members", () => ({
  useTenantMembersListTenantUsers: () => queryResult({ data: { items: USERS } }),
  useTenantMembersCreateTenantUser: () => mutStub(),
  useTenantMembersUpdateTenantUser: () => mutStub(),
  useTenantMembersDeleteTenantUser: () => mutStub(),
  useTenantMembersAssignTenantMemberRoles: () => mutStub(),
}));
// 批 18：添加成员 = 搜索选人（不创建用户）——数据源 admin/users listSysUsers
vi.mock("@/api/endpoints/admin-users/admin-users", () => ({
  useAdminUsersListSysUsers: () =>
    queryResult({
      data: {
        items: [
          { id: "u1", username: "alice", email: "alice@acme.io", status: "active" },
          { id: "u-dave", username: "dave", email: "dave@acme.io", status: "active" },
          { id: "u-erin", username: "erin", email: "erin@acme.io", status: "active" },
        ],
        page: 0,
        pageSize: 20,
        total: 3,
      },
    }),
}));
vi.mock("@/api/endpoints/tenant-roles/tenant-roles", () => ({
  useTenantRolesListSysRoles: () => queryResult({ data: { items: ROLES } }),
}));
// legacy 死桩清空：页面 import 它 = 回归 = 列表空 = 红
vi.mock("@/api/endpoints", () => ({
  useTenantUsersListUsers: () => queryResult({ data: { items: [] } }),
  useTenantRolesListRoles: () => queryResult({ data: { items: [] } }),
}));

describe("M01.F01 用户管理（tenant-scoped）", () => {
  it("渲染用户列表行（真源接线，死桩禁用）", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.getAllByTestId("user-row")).toHaveLength(3);
    expect(screen.getByText("bob")).toBeTruthy();
    expect(screen.getByText("carol")).toBeTruthy();
  });

  it("添加按钮挂 data-fn=M01.F04.I03", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    const btn = screen
      .getAllByRole("button")
      .find((b) => b.getAttribute("data-fn") === "M01.F04.I03");
    expect(btn).toBeTruthy();
    expect(btn!.textContent).toContain("添加成员");
  });

  // 2026-12-06 人裁（页面单标题收口第二批）：卡片级「租户成员列表 (N)」复述
  // 标题退役——页头 h1 已是「租户成员」
  it("页头为租户成员、无卡片级复述标题、行按钮为移除成员", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.queryByText(/租户成员列表/), "卡片级复述标题应退役").toBeNull();
    expect(screen.queryByText("用户列表")).toBeNull();
    expect(screen.queryByText("用户管理")).toBeNull();
    expect(screen.getAllByText("移除成员").length).toBe(3);
  });

  // 2026-11-04 人工测试反馈（批 11）：分配角色选项只显示角色名称，不显示角色代码
  it("分配角色弹窗选项只显示角色名称，不含 roleCode", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    const roleBtn = screen
      .getAllByRole("button")
      .find((b) => b.getAttribute("data-fn") === "M01.F02.I01");
    expect(roleBtn).toBeTruthy();
    fireEvent.click(roleBtn!);
    const dlg = await screen.findByRole("dialog");
    expect(dlg.textContent).toContain("租户管理员");
    expect(dlg.textContent).toContain("成员");
    expect(dlg.textContent).not.toContain("admin");
    expect(dlg.textContent).not.toContain("member");
  });

  // 批 18（2026-11-05 人裁）：添加成员改搜索选人（不创建用户）——
  // 替代批 17 的初始密码字段（随本批删除，不再走创建用户路径）
  it("添加成员弹窗为搜索选人：有搜索框，无密码/用户名表单字段", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    fireEvent.click(screen.getByText("添加成员"));
    await screen.findByRole("dialog");
    expect(screen.getByTestId("member-search-input")).toBeTruthy();
    expect(screen.queryByTestId("crud-field-password")).toBeNull();
    expect(screen.queryByTestId("crud-field-username")).toBeNull();
    expect(screen.getByTestId("member-search-input").getAttribute("placeholder")).toBe(
      "输入用户名或邮箱搜索",
    );
  });

  it("候选列出用户名+邮箱，已在租户的置灰标「已在租户中」", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    fireEvent.click(screen.getByText("添加成员"));
    await screen.findByRole("dialog");
    const options = (["u1", "u-dave", "u-erin"] as const).map(
      (id) => screen.getByTestId(`member-search-option[${id}]`) as HTMLButtonElement,
    );
    expect(options).toHaveLength(3);
    const dave = screen.getByTestId("member-search-option[u-dave]") as HTMLButtonElement;
    expect(dave.textContent).toContain("dave");
    expect(dave.textContent).toContain("dave@acme.io");
    expect(dave.disabled).toBe(false);
    // alice 已在当前租户成员列表 → 置灰不可选
    const aliceOpt = screen.getByTestId("member-search-option[u1]") as HTMLButtonElement;
    expect(aliceOpt.disabled).toBe(true);
    expect(aliceOpt.textContent).toContain("已在租户中");
  });

  it("选中候选确认 → 提交仅 {username, email}，无 password/status", async () => {
    h.createCalls.length = 0;
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    fireEvent.click(screen.getByText("添加成员"));
    fireEvent.click(screen.getByTestId("member-search-option[u-dave]"));
    fireEvent.click(screen.getByTestId("member-pick-confirm"));
    expect(h.createCalls).toHaveLength(1);
    const data = h.createCalls[0]!.data;
    expect(data.username).toBe("dave");
    expect(data.email).toBe("dave@acme.io");
    expect(data.password).toBeUndefined();
    expect(data.status).toBeUndefined();
  });

  // 2026-11-04 人工测试反馈（批 13）：成员状态只呈现 启用/停用——
  // 表单不再提供 暂停/已邀请，列表徽章（含存量 invited=carol）也只显示两态
  it("成员状态只有 启用/停用：invited 用户显示 停用，弹窗无 暂停/已邀请", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.getAllByText("启用")).toHaveLength(2); // alice/bob
    expect(screen.getAllByText("停用")).toHaveLength(1); // carol(invited)
    expect(screen.queryByText("已邀请")).toBeNull();
    // 批 18：创建弹窗已是搜索选人——不再有状态表单字段
    fireEvent.click(screen.getByText("添加成员"));
    await screen.findByRole("dialog");
    expect(screen.queryByTestId("crud-field-status")).toBeNull();
  });

  // 2026-12-06 人裁：页面单标题——租户上下文复述副标题（「X 的所有成员」）退役
  // （顶栏租户切换器已承载该信息）。react/vue/angular 同款回放。
  it("页面单标题：不渲染「X 的所有成员」副标题", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof UserListPage
    >[0]["params"];
    render(
      <TestProviders>
        <UserListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.queryByText(/的所有成员/)).toBeNull();
  });
});
