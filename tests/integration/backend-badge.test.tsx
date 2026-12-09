// 1.A⑯ 切换器登录页收口批（2026-12-09 人裁）：切换器只放登录界面、内页撤掉；
// 去「env 默认」项（nextjs 即真默认）；下拉加宽。
// app-shell 运行时断言（挂载面归零）+ 登录页挂载源码断言 + 组件契约 dom 断言。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { AppShell } from "../../src/components/app/app-shell";
import { BackendBadge } from "../../src/components/app/backend-badge";
import { TestProviders } from "../state-helpers";

describe("1.A⑯ 切换器登录页收口", () => {
  it("app-shell 内页不再挂载 BackendBadge（内页撤掉，涉及授权面收敛）", () => {
    render(
      <TestProviders>
        <AppShell>
          <div>content</div>
        </AppShell>
      </TestProviders>,
    );
    expect(screen.queryByTestId("backend-badge")).toBeNull();
  });

  it("登录页挂载 BackendBadge（切换器只放登录界面）", () => {
    const loginSrc = readFileSync(resolve(process.cwd(), "src/app/login/page.tsx"), "utf8");
    expect(loginSrc).toContain("BackendBadge");
  });

  it("下拉无「env 默认」项、七栈齐全、默认档显示 nextjs、内容加宽 w-80", () => {
    render(<BackendBadge variant="plain" />);
    // 触发器默认档 = 真默认 nextjs（不再是 "(env 默认)"）
    expect(screen.getByTestId("backend-badge").textContent).toContain("nextjs");
    expect(screen.getByTestId("backend-badge").textContent).not.toContain("env 默认");

    // radix 下拉 jsdom 开窗走键盘事件（app-selector 同款先例）
    fireEvent.keyDown(screen.getByTestId("backend-badge").querySelector("button")!, {
      key: "Enter",
    });
    const menu = screen.getByRole("menu");
    expect(within(menu).queryByText("env 默认（部署配置）")).toBeNull();
    for (const key of ["nextjs", "aspnetcore", "springboot", "rails", "fastapi", "laravel", "go"]) {
      expect(within(menu).getByText(key)).toBeTruthy();
    }
    // 加宽：w-56 → w-80（2026-12-09 人裁「适当宽一点」，七项含 URL 行）
    const content = menu.closest("[data-radix-popper-content-wrapper]")?.firstElementChild;
    expect(content?.className).toContain("w-80");
  });
});
