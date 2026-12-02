// M01.F05.I01 — 平台级用户管理页（/admin/users）
// REQ-2026-038 §4（2026-11-07 人裁）：侧边栏「用户管理」菜单 + 平台级用户列表页。
// 数据源 = GET /api/v1/admin/users（listSysUsers，批 18 上线 op；契约 status 字符串三态）。
// 测试 mock orval hook，断言行渲染/三态徽章/搜索参数透传；真库行为在 contract-test 仓（live）。
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TestProviders, queryResult } from "../state-helpers";
import AdminUsersPage from "../../src/app/admin/users/page";

const h = vi.hoisted(() => ({
  lastParams: undefined as Record<string, unknown> | undefined,
  items: [
    {
      id: "u1",
      username: "alice",
      email: "alice@acme.io",
      status: "active",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    {
      id: "u-carol",
      username: "carol",
      email: "carol@acme.io",
      status: "invited",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
    {
      id: "u-dave",
      username: "dave",
      email: "dave@acme.io",
      status: "disabled",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ],
}));

vi.mock("@/api/endpoints/admin-users/admin-users", () => ({
  useAdminUsersListSysUsers: (params?: Record<string, unknown>) => {
    h.lastParams = params;
    return queryResult({
      data: { items: h.items, page: 0, pageSize: 20, total: h.items.length },
    });
  },
}));

describe("M01.F05 平台用户管理（/admin/users）", () => {
  beforeEach(() => {
    h.lastParams = undefined;
  });

  it("渲染平台用户列表行（alice/carol/dave）", async () => {
    render(
      <TestProviders>
        <AdminUsersPage />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.getAllByTestId("admin-user-row")).toHaveLength(3);
    expect(screen.getByText("carol")).toBeTruthy();
    expect(screen.getByText("dave")).toBeTruthy();
    expect(screen.getByText("alice@acme.io")).toBeTruthy();
  });

  it("状态徽章三态：active=启用 / invited=已邀请 / disabled=已禁用", async () => {
    render(
      <TestProviders>
        <AdminUsersPage />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.getByText("启用")).toBeTruthy();
    expect(screen.getByText("已邀请")).toBeTruthy();
    expect(screen.getByText("已禁用")).toBeTruthy();
  });

  it("页面挂 data-fn=M01.F05.I01", async () => {
    render(
      <TestProviders>
        <AdminUsersPage />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(document.querySelector('[data-fn="M01.F05.I01"]')).toBeTruthy();
  });

  it("搜索框输入 + 点搜索 → hook 收到 query 参数", async () => {
    render(
      <TestProviders>
        <AdminUsersPage />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(h.lastParams?.query).toBeUndefined();
    fireEvent.change(screen.getByTestId("admin-users-search"), {
      target: { value: "ali" },
    });
    fireEvent.click(screen.getByTestId("admin-users-search-btn"));
    expect(h.lastParams?.query).toBe("ali");
  });

  it("平台用户页只读：无新建/编辑/删除按钮，无密码字段", async () => {
    render(
      <TestProviders>
        <AdminUsersPage />
      </TestProviders>,
    );
    await screen.findByText("alice");
    expect(screen.queryByText("新建用户")).toBeNull();
    expect(screen.queryByText("编辑")).toBeNull();
    expect(screen.queryByText("删除")).toBeNull();
    expect(document.body.textContent).not.toContain("password");
  });
});
