// M00.F05 — tenant-scoped 应用订阅列表
// 本文件级 mock 覆盖 setup 全局桩：断言应用名称列（join admin-clients）
// 与状态中文标签（家族约定 0=待激活/1=启用/2=停用，此前 msw 无 handler 落 faker 巨数）。
import { beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestProviders, queryResult, mutStub } from "../state-helpers";
import TenantApplicationsListPage from "../../src/app/tenants/[tenantId]/applications/page";

const { state } = vi.hoisted(() => ({
  state: {
    apps: [
      {
        id: "t1",
        tenantId: "abc",
        clientId: "lab-management",
        status: 1,
        expireTime: "2027-01-01T00:00:00Z",
        createdAt: "2026-01-20T08:00:00Z",
      },
      // 2026-12-28 人裁 erp/crm 剔除：订阅目标改 saas-console（唯一可订阅应用）
      {
        id: "t2",
        tenantId: "abc",
        clientId: "saas-console",
        status: 0,
        createdAt: "2026-02-14T09:30:00Z",
      },
    ],
    clients: [
      { id: "c1", clientId: "lab-management", clientName: "建筑工程实验室管理系统" },
      { id: "c2", clientId: "saas-console", clientName: "SaaS 控制台" },
    ] as Array<Record<string, string>>,
  },
}));

vi.mock("@/api/endpoints", () => ({
  useAdminTenantsGetTenant: () => queryResult({ data: { name: "ACME Corp", tenantKey: "acme" } }),
  useTenantApplicationsListTenantApplications: () => queryResult({ data: { items: state.apps } }),
  useTenantApplicationsSubscribeTenantApplication: () => mutStub(),
  useTenantApplicationsUpdateTenantApplication: () => mutStub(),
  useTenantApplicationsRemoveTenantApplication: () => mutStub(),
  useAdminClientsListClients: () => queryResult({ data: { items: state.clients } }),
}));

describe("M00.F05 租户应用", () => {
  beforeEach(() => {
    state.apps = [
      {
        id: "t1",
        tenantId: "abc",
        clientId: "lab-management",
        status: 1,
        expireTime: "2027-01-01T00:00:00Z",
        createdAt: "2026-01-20T08:00:00Z",
      },
      {
        id: "t2",
        tenantId: "abc",
        clientId: "saas-console",
        status: 0,
        createdAt: "2026-02-14T09:30:00Z",
      },
    ];
  });

  it("渲染订阅应用按钮挂 data-fn=M00.F05.I02", async () => {
    const params = (await Promise.resolve({
      tenantId: "abc",
    })) as unknown as Parameters<typeof TenantApplicationsListPage>[0]["params"];
    render(
      <TestProviders>
        <TenantApplicationsListPage params={params} />
      </TestProviders>,
    );
    expect(
      screen.getAllByRole("button").find((b) => b.getAttribute("data-fn") === "M00.F05.I02"),
    ).toBeTruthy();
  });

  it("空列表显示 EmptyState", async () => {
    state.apps = [];
    const params = (await Promise.resolve({
      tenantId: "abc",
    })) as unknown as Parameters<typeof TenantApplicationsListPage>[0]["params"];
    render(
      <TestProviders>
        <TenantApplicationsListPage params={params} />
      </TestProviders>,
    );
    expect(screen.getByText(/还没有订阅应用/)).toBeTruthy();
  });

  it("列表行渲染应用名称（join admin-clients）+ 状态中文标签", async () => {
    const params = (await Promise.resolve({
      tenantId: "abc",
    })) as unknown as Parameters<typeof TenantApplicationsListPage>[0]["params"];
    render(
      <TestProviders>
        <TenantApplicationsListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("建筑工程实验室管理系统");
    expect(screen.getByText("SaaS 控制台")).toBeTruthy();
    expect(screen.getAllByTestId("tenant-app-row")).toHaveLength(2);
    expect(screen.getByText("启用")).toBeTruthy();
    expect(screen.getByText("待激活")).toBeTruthy();
  });

  // 2026-12-06 人裁（页面单标题收口第二批）：卡片级「租户应用列表 (N)」复述
  // 标题退役——页头 h1 已是「租户应用」；旧名 应用订阅列表 仍禁
  it("无卡片级复述标题，仍不叫 应用订阅列表", async () => {
    const params = (await Promise.resolve({
      tenantId: "abc",
    })) as unknown as Parameters<typeof TenantApplicationsListPage>[0]["params"];
    render(
      <TestProviders>
        <TenantApplicationsListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("建筑工程实验室管理系统");
    expect(screen.queryByText(/租户应用列表/), "卡片级复述标题应退役").toBeNull();
    expect(screen.queryByText("应用订阅列表")).toBeNull();
  });

  // 2026-11-04 人工测试反馈：列序 Client ID 在前；Client ID/状态/到期时间定宽，应用名称吃剩余
  // 2026-11-04 第三批：界面去英文——表头 Client ID → 客户端 ID
  it("表头列序 客户端ID→应用名称→状态→到期时间→操作，且三列定宽", async () => {
    const params = (await Promise.resolve({
      tenantId: "abc",
    })) as unknown as Parameters<typeof TenantApplicationsListPage>[0]["params"];
    render(
      <TestProviders>
        <TenantApplicationsListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("建筑工程实验室管理系统");
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toEqual(["客户端 ID", "应用名称", "状态", "到期时间", "操作"]);
    expect(screen.queryByText("Client ID")).toBeNull();
    const [clientIdTh, appTh, statusTh, expireTh] = screen.getAllByRole("columnheader");
    expect(clientIdTh!.className).toMatch(/w-\d+/);
    expect(statusTh!.className).toMatch(/w-\d+/);
    expect(expireTh!.className).toMatch(/w-\d+/);
    expect(appTh!.className).not.toMatch(/w-\d+/); // 应用名称不定宽，吃剩余
  });

  // 2026-12-06 人裁：页面单标题——租户上下文复述副标题（「X 的应用订阅」）退役
  // （顶栏租户切换器已承载该信息）。react/vue/angular 同款回放。
  it("页面单标题：不渲染「X 的应用订阅」副标题", async () => {
    const params = (await Promise.resolve({
      tenantId: "abc",
    })) as unknown as Parameters<typeof TenantApplicationsListPage>[0]["params"];
    render(
      <TestProviders>
        <TenantApplicationsListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("建筑工程实验室管理系统");
    expect(screen.queryByText(/的应用订阅/)).toBeNull();
  });
});
