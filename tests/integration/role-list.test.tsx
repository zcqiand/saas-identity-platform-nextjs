// M02.F01 — tenant-scoped 角色列表
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import RoleListPage from "../../src/app/tenants/[tenantId]/roles/page";

describe("M02.F01 角色权限（tenant-scoped）", () => {
  it("渲染角色列表，新建角色按钮挂 data-fn=M00.F03.I02", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof RoleListPage
    >[0]["params"];
    render(
      <TestProviders>
        <RoleListPage params={params} />
      </TestProviders>,
    );
    expect(
      screen.getAllByRole("button").find((b) => b.getAttribute("data-fn") === "M00.F03.I02"),
    ).toBeTruthy();
  });

  // 2026-11-04 人工测试反馈（第二批）：页标题与侧边栏菜单同源——租户角色
  it("页标题显示 租户角色，不再叫 角色权限", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof RoleListPage
    >[0]["params"];
    render(
      <TestProviders>
        <RoleListPage params={params} />
      </TestProviders>,
    );
    expect(await screen.findByText("租户角色")).toBeTruthy();
    expect(screen.queryByText("角色权限")).toBeNull();
  });

  // 2026-11-04 第三批：界面去英文——表头 Code → 代码
  it("角色表表头显示 代码，不显示 Code", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof RoleListPage
    >[0]["params"];
    render(
      <TestProviders>
        <RoleListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("租户角色");
    const headers = screen.getAllByRole("columnheader").map((h) => h.textContent);
    expect(headers).toContain("代码");
    expect(screen.queryByText("Code")).toBeNull();
  });

  // 2026-12-06 人裁：页面单标题——租户上下文复述副标题（「X 的角色矩阵」）退役
  // （顶栏租户切换器已承载该信息，副标题冗余）。react/vue/angular 同款回放。
  it("页面单标题：不渲染「X 的角色矩阵」副标题", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof RoleListPage
    >[0]["params"];
    render(
      <TestProviders>
        <RoleListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("租户角色");
    expect(screen.queryByText(/的角色矩阵/)).toBeNull();
  });

  // 2026-12-06 人裁（页面单标题收口第二批）：卡片级「角色列表 (N)」复述标题退役
  it("无卡片级复述标题：页面不出现「角色列表」文案", async () => {
    const params = (await Promise.resolve({ tenantId: "abc" })) as unknown as Parameters<
      typeof RoleListPage
    >[0]["params"];
    render(
      <TestProviders>
        <RoleListPage params={params} />
      </TestProviders>,
    );
    await screen.findByText("租户角色");
    await screen.findAllByTestId("role-row");
    expect(screen.queryByText(/角色列表/), "卡片级复述标题应退役").toBeNull();
  });
});
