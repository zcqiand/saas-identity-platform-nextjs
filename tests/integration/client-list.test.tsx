// M04.F01 — 平台级应用维护列表
// 2026-11-04 人工测试反馈（第二批）：页标题与侧边栏菜单同源——应用维护（原 应用管理）
// 批 22（2026-11-07 人工测试反馈）：列表状态徽章两态 启用/停用（原默认文案 活跃/已暂停）
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { TestProviders, queryResult, mutStub } from "../state-helpers";
import AppListPage from "../../src/app/admin/clients/page";

const h = vi.hoisted(() => ({
  apps: [
    { id: "a1", clientId: "app-a", clientName: "测试应用A", status: 1 },
    { id: "a2", clientId: "app-b", clientName: "测试应用B", status: 0 },
  ],
}));

// queryResult/mutStub 批 24 simplify 收敛到 state-helpers（原第 5 份局部复制删除）

vi.mock("@/api/endpoints/admin-clients/admin-clients", () => ({
  useAdminClientsListClients: () => queryResult({ data: { items: h.apps } }),
  useAdminClientsCreateClient: () => mutStub(),
  useAdminClientsUpdateClient: () => mutStub(),
  useAdminClientsDeleteClient: () => mutStub(),
  useAdminClientsSetClientStatus: () => mutStub(),
}));

describe("M04.F01 应用维护（平台 admin）", () => {
  // 2026-12-06 人裁（页面单标题收口第二批扩展）：卡片级「应用列表 (N)」复述
  // 标题退役——页头 h1 已是「应用维护」
  it("无卡片级复述标题：页面不出现「应用列表」文案", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    await screen.findByText("新建应用");
    expect(screen.queryByText(/应用列表/), "卡片级复述标题应退役").toBeNull();
  });

  it("页标题显示 应用维护，不再叫 应用管理", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    expect(screen.getByText("应用维护")).toBeTruthy();
    expect(screen.queryByText("应用管理")).toBeNull();
  });

  // 2026-11-04 第三批：界面去英文——弹窗标签 Client ID/Scopes → 客户端 ID/授权范围
  it("新建应用弹窗标签显示 客户端 ID/授权范围，不显示 Client ID/Scopes", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    fireEvent.click(screen.getByText("新建应用"));
    const dlg = await screen.findByRole("dialog");
    expect(dlg.textContent).toContain("客户端 ID");
    expect(dlg.textContent).toContain("授权范围");
    expect(dlg.textContent).not.toContain("Client ID");
    expect(dlg.textContent).not.toContain("Scopes");
  });

  // 批 22：状态徽章只有 启用/停用 两态（同租户列表 批 12 文案收敛）
  it("应用列表状态徽章两态：启用/停用，不显示 活跃/已暂停", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    await screen.findByText("测试应用A");
    // 徽章（启用/停用）+ 行内切换按钮（停用/启用）各出现一次 → 各 ≥2
    expect(screen.getAllByText("启用").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("停用").length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText("活跃")).toBeNull();
    expect(screen.queryByText("已暂停")).toBeNull();
  });

  // 批 23（2026-11-07 人裁）：删幻影表单字段——isFirstParty/icon/sortOrder 三处全无
  // （契约 UpdateOAuthClientRequest/CreateOAuthClientRequest、oauth_client DB 列、消费逻辑均无），
  // 表单提交后被 zod 静默丢弃；界面不许许诺不存在的能力。
  it("新建应用弹窗无幻影字段：一方应用/图标/排序 不出现", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    fireEvent.click(screen.getByText("新建应用"));
    const dlg = await screen.findByRole("dialog");
    expect(dlg.textContent).not.toContain("一方应用");
    expect(dlg.textContent).not.toContain("图标");
    expect(dlg.textContent).not.toContain("排序");
    // 真实契约字段仍在
    expect(dlg.textContent).toContain("客户端 ID");
    expect(dlg.textContent).toContain("状态");
  });

  it("编辑应用弹窗无幻影字段：一方应用/图标/排序 不出现", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    await screen.findByText("测试应用A");
    fireEvent.click(within(screen.getAllByTestId("app-row")[0]!).getByText("编辑"));
    const dlg = await screen.findByRole("dialog");
    expect(dlg.textContent).not.toContain("一方应用");
    expect(dlg.textContent).not.toContain("图标");
    expect(dlg.textContent).not.toContain("排序");
  });

  // 2026-12-21 截图审核批① 盘点实锤：本页整组功能锚错挂菜单域（M04.F04.*）——
  // shared 树 M04.F01.I02/I04/I05 = 创建/更新/删除 OAuth 应用（react/vue 两仓正典同值）。
  it("功能锚挂 shared 正典：新建/编辑/删除 = M04.F01.I02/I04/I05，非菜单域 M04.F04.*", async () => {
    render(
      <TestProviders>
        <AppListPage />
      </TestProviders>,
    );
    await screen.findByText("测试应用A");
    expect(screen.getByText("新建应用").getAttribute("data-fn")).toBe("M04.F01.I02");
    const row = within(screen.getAllByTestId("app-row")[0]!);
    expect(row.getByText("编辑").getAttribute("data-fn")).toBe("M04.F01.I04");
    expect(row.getByText("删除").getAttribute("data-fn")).toBe("M04.F01.I05");
  });
});
