// M00.F01 — 平台级租户管理
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import TenantListPage from "../../src/app/tenants/page";

describe("M00.F01 租户管理（平台 admin）", () => {
  it("渲染租户列表，新建按钮挂 data-fn=M00.F01.I02", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    const btn = screen
      .getAllByRole("button")
      .find((b) => b.getAttribute("data-fn") === "M00.F01.I02");
    expect(btn).toBeTruthy();
    const rows = await screen.findAllByTestId("tenant-row");
    expect(rows.length).toBeGreaterThan(0);
  });

  // 2026-11-04 人工测试反馈①：状态徽章统一两态（种子 acme/globex=active、initech=suspended）
  // 批 12：suspended 文案 暂停 → 停用
  it("租户列表状态徽章显示 启用/停用，不再显示 活跃/暂停/已暂停", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    expect(screen.getAllByText("启用")).toHaveLength(2);
    expect(screen.getByText("停用")).toBeTruthy();
    expect(screen.queryByText("活跃")).toBeNull();
    expect(screen.queryByText("暂停")).toBeNull();
    expect(screen.queryByText("已暂停")).toBeNull();
  });

  // 2026-11-04 人工测试反馈②：编辑租户 Code 不可编辑（tenantKey 是身份字段）
  it("编辑租户弹窗 Code 输入禁用、名称可编辑", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    const editBtn = screen
      .getAllByRole("button")
      .find((b) => b.getAttribute("data-fn") === "M00.F01.I04");
    expect(editBtn).toBeTruthy();
    fireEvent.click(editBtn!);
    const code = await screen.findByTestId("crud-field-tenantKey")!;
    expect(code).toBeDisabled();
    const name = screen.getByTestId("crud-field-name");
    expect(name).not.toBeDisabled();
  });

  // 2026-12-06 人裁（页面单标题收口第二批扩展）：页头说明副标题与卡片级
  // 「租户列表 (N)」复述标题退役——页头 h1 已是「租户维护」
  it("无复述副标题与卡片级标题：页面不出现「租户列表」与职责说明文案", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    expect(screen.queryByText(/租户列表/), "卡片级复述标题应退役").toBeNull();
    expect(screen.queryByText("管理 SaaS 平台上的所有租户账号")).toBeNull();
  });

  // 2026-12-06 人裁：页面单标题收口——已选中复述副标题退役，租户切换器已承载
  it("点行选中后页面不再出现「已选中 … (acme)」复述", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    const rows = await screen.findAllByTestId("tenant-row");
    fireEvent.click(rows[0]!); // 种子首行 = acme
    await screen.findAllByTestId("tenant-row");
    expect(screen.queryByText("(acme)")).toBeNull();
    expect(screen.queryByText(/\(00000000\)/)).toBeNull();
  });

  // 2026-11-04 人工测试反馈：表头 Code→代码；代码/状态定宽，名称吃剩余
  it("表头为 代码/名称/状态/操作，代码与状态定宽、名称不定宽", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual(["", "代码", "名称", "状态", "操作"]);
    const [, codeTh, nameTh, statusTh] = headers;
    expect(codeTh!.className).toMatch(/w-\d+/);
    expect(statusTh!.className).toMatch(/w-\d+/);
    expect(nameTh!.className).not.toMatch(/w-\d+/); // 名称不定宽，吃剩余
  });

  // 2026-11-04 人工测试反馈（第二批）：页标题与侧边栏菜单同源——租户维护
  it("页标题显示 租户维护，不再叫 租户管理", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    expect(screen.getByText("租户维护")).toBeTruthy();
    expect(screen.queryByText("租户管理")).toBeNull();
  });

  // 2026-11-04 人工测试反馈（第二批）：旧 localStorage 条目缺 key 时已选中描述
  // 也从列表解析出 tenantKey（不再显示 UUID 前缀 00000000）
  // 2026-11-04 第三批：界面去英文——字段标签 Code → 代码
  it("新建租户弹窗字段标签显示 代码，不显示 Code", async () => {
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    fireEvent.click(screen.getByText("新建租户"));
    const dlg = await screen.findByRole("dialog");
    expect(dlg.textContent).toContain("代码");
    expect(dlg.textContent).not.toContain("Code");
  });

  // 2026-12-06 人裁：已选中复述副标题退役（localStorage 还原路径同样不出现）
  it("localStorage 还原选中后页面不再出现「已选中 … (acme)」复述", async () => {
    window.localStorage.setItem(
      "saas.selected.tenant",
      JSON.stringify({ id: "00000000-0000-0000-0000-000000000001", name: "ACME Corp" }),
    );
    render(
      <TestProviders>
        <TenantListPage />
      </TestProviders>,
    );
    await screen.findAllByTestId("tenant-row");
    expect(screen.queryByText("(acme)")).toBeNull();
    expect(screen.queryByText(/\(00000000\)/)).toBeNull();
  });
});
