// M08 menus 页 OAuthClient 形状回归：页面只读 clientId/clientName（2026-09-12 收敛）。
// 背景 bug：运行时切到真后端（OAuthClient 形状）时页面读旧 App 字段 → 「当前应用 — ()」+ 下拉空。
// 批 22（2026-11-07 人工测试反馈）：菜单树类型列显示 分组/页面/操作
// （契约 directory/menu/button 的中文映射；旧文案 目录/菜单/按钮 不许回流）。
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import MenuTreePage from "../../src/app/admin/clients/[clientId]/menus/page";
import { treeOptionLabel } from "../../src/components/app/tree-table";
import { TestProviders, queryResult, mutStub } from "../state-helpers";
import { apps } from "../../../saas-identity-platform-shared/seeds";

const h = vi.hoisted(() => ({
  menus: [] as Array<Record<string, unknown>>,
}));

const MENU_ROWS: Array<Record<string, unknown>> = [
  {
    id: "m1",
    clientId: "lab-management",
    parentId: null,
    title: "分组甲",
    type: "directory",
    sortOrder: 1,
    status: 1,
  },
  {
    id: "m2",
    clientId: "lab-management",
    parentId: null,
    title: "页面乙",
    type: "menu",
    sortOrder: 2,
    status: 1,
  },
  {
    id: "m3",
    clientId: "lab-management",
    parentId: null,
    title: "操作丙",
    type: "button",
    sortOrder: 3,
    status: 1,
  },
];

// queryResult/mutStub 批 24 simplify 收敛到 state-helpers；scrollIntoView polyfill 收进 setup.ts

// 页面走真源 tag 模块（不走 barrel），与 setup.ts 的全局桩路径不同，这里局部覆盖。
vi.mock("@/api/endpoints/admin-clients/admin-clients", () => ({
  useAdminClientsListClients: () =>
    queryResult({ data: { items: apps, page: 1, pageSize: apps.length, total: apps.length } }),
}));
vi.mock("@/api/endpoints/client-menus/client-menus", () => ({
  useClientMenusListSysMenus: () => queryResult({ data: h.menus }),
  useClientMenusCreateSysMenu: () => mutStub(),
  useClientMenusUpdateSysMenu: () => mutStub(),
  useClientMenusDeleteSysMenu: () => mutStub(),
  useClientMenusMoveSysMenu: () => mutStub(),
}));

describe("M08.F04 menus 页 — OAuthClient 契约形状", () => {
  beforeEach(() => {
    h.menus = [];
  });

  it("头部显示 clientName + clientId，下拉含全部应用（纯契约形状数据下）", async () => {
    render(
      <TestProviders>
        <MenuTreePage params={Promise.resolve({ clientId: "lab-management" })} />
      </TestProviders>,
    );
    // fixture clientName 与页面渲染文本（头部 + Select 触发器值两处出现 → AllBy）
    const lab = apps.find((a) => a.clientId === "lab-management")!;
    expect((await screen.findAllByText(lab.clientName)).length).toBeGreaterThan(0);
    expect(screen.getByText(`(${lab.clientId})`)).toBeTruthy();
    // 下拉不空：每个 app 一个 option（data-testid 按 id 键，保持原有约定）。
    // radix Select 的 portal 内容默认不挂载，键盘事件走 open（jsdom 对 pointer capture 支持不全）。
    fireEvent.keyDown(screen.getByTestId("app-selector-trigger"), { key: "Enter" });
    for (const a of apps) {
      expect(screen.getByTestId(`app-option-${a.id}`)).toBeTruthy();
    }
  });

  // 批 22：类型列 契约 directory/menu/button → 分组/页面/操作（旧文案不许回流）
  it("菜单树类型列显示 分组/页面/操作", async () => {
    h.menus = MENU_ROWS;
    render(
      <TestProviders>
        <MenuTreePage params={Promise.resolve({ clientId: "lab-management" })} />
      </TestProviders>,
    );
    await screen.findByText("分组甲");
    const rows = screen.getAllByTestId("menu-row");
    expect(rows).toHaveLength(3);
    // 类型列 = 第 2 个 td（名称/类型/状态/操作）
    const typeCell = (row: HTMLElement) =>
      (row.querySelectorAll("td")[1] as HTMLElement).textContent;
    expect(typeCell(rows[0]!)).toBe("分组");
    expect(typeCell(rows[1]!)).toBe("页面");
    expect(typeCell(rows[2]!)).toBe("操作");
    // 行内旧文案不许回流（表头「操作」列名除外，故按行内取）
    for (const row of rows) {
      const rowText = within(row).queryByText("目录");
      expect(rowText).toBeNull();
    }
  });

  // 批 22：父菜单下拉按树结构显示——文案构造器纯函数断言
  // （radix Select 在 Dialog 内 jsdom 无法开窗：焦点陷阱 + pointer-events 锁，开窗留给人工复测）
  it("父菜单下拉树形文案：顶级平文名，子级全角缩进 + └─ 引导", async () => {
    h.menus = [
      MENU_ROWS[0]!, // 分组甲（顶级）
      { ...MENU_ROWS[1]!, parentId: "m1", sortOrder: 1 }, // 页面乙 挂 分组甲 下
    ];
    render(
      <TestProviders>
        <MenuTreePage params={Promise.resolve({ clientId: "lab-management" })} />
      </TestProviders>,
    );
    await screen.findByText("分组甲");
    // 新建菜单弹窗挂了父菜单下拉（锚在，选项文案由 parentTreeOptionLabel 构造）
    fireEvent.click(screen.getByText("新建菜单"));
    await screen.findByRole("dialog");
    expect(screen.getAllByTestId("crud-field-parentId").some((el) => el.tagName === "BUTTON")).toBe(
      true,
    );
    // 文案构造器：顶级平文名 / 子级 └─ / 孙级再缩进一格（全角空格不被 HTML 折叠）
    expect(treeOptionLabel({ depth: 0, title: "分组甲", id: "m1" })).toBe("分组甲");
    expect(treeOptionLabel({ depth: 1, title: "页面乙", id: "m2" })).toBe("　└─ 页面乙");
    expect(treeOptionLabel({ depth: 2, title: "操作丙", id: "m3" })).toBe("　　└─ 操作丙");
  });
});
