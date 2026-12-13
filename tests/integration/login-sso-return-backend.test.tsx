// LoginPage OAuth 回跳构造接线测试（backend 参数发送端，2026-12-13 人裁）。
//
// 页面在三条回跳路径（auto-return / oauthReturn 提交后 / 跳板 authorize 后）
// 统一走 buildSsoReturnUrl 构造回跳 URL；本文件钉「页面在对的时机调构造器」，
// URL 形状（backend 值来源）由 sso-return-url.test.ts 单测钉。
// 切换器面不挂功能 ID（1.A⑯ 人裁先例：dev 诊断工具）。
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import LoginPage from "../../src/app/login/page";

const { sessionsLoginMock, authorizeMock, ssoReturnMock } = vi.hoisted(() => ({
  sessionsLoginMock: vi.fn(),
  authorizeMock: vi.fn(),
  ssoReturnMock: vi.fn(),
}));
vi.mock("../../src/api/endpoints/auth/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/api/endpoints/auth/auth")>();
  return {
    ...actual,
    useSessionsLogin: () => ({ mutateAsync: sessionsLoginMock }),
  };
});
vi.mock("../../src/api/endpoints/oauth/oauth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/api/endpoints/oauth/oauth")>();
  return {
    ...actual,
    useOAuthAuthorize: () => ({ mutateAsync: authorizeMock }),
  };
});
vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
  Toaster: () => null,
}));
// 回跳构造 mock：页面侧只验调用时机与参数；URL 形状单测另钉
vi.mock("../../src/lib/sso-return-url", () => ({
  buildSsoReturnUrl: ssoReturnMock,
}));

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.HTMLElement.prototype.hasPointerCapture = () => false;
  window.HTMLElement.prototype.releasePointerCapture = () => {};
});

const LOGIN_RESPONSE = {
  accessToken: "at-1",
  refreshToken: "rt-1",
  user: { id: "u-1", email: "alice@acme.io" },
  availableTenants: [{ tenantId: "t-1" }],
  clientId: "lab-management",
};

const LAB_REDIRECT_URI = "http://localhost:5201/login";

function renderLogin(url: string) {
  window.history.replaceState({}, "", url);
  render(
    <TestProviders>
      <LoginPage />
    </TestProviders>,
  );
}

async function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText(/用户名/), { target: { value: "alice" } });
  fireEvent.change(screen.getByLabelText(/密码/), { target: { value: "dev123456" } });
  fireEvent.submit(screen.getByRole("button", { name: /登/ }));
}

describe("LoginPage OAuth 回跳构造接线（backend 发送端）", () => {
  beforeEach(() => {
    sessionsLoginMock.mockReset();
    authorizeMock.mockReset();
    ssoReturnMock.mockReset();
    localStorage.clear();
    window.history.replaceState({}, "", "/login");
  });

  it("已认证自动回跳（?code=&redirect_uri=）→ mount 即走回跳构造器", async () => {
    renderLogin(
      "/login?code=c-1&redirect_uri=" +
        encodeURIComponent(LAB_REDIRECT_URI) +
        "&state=s-1&client_id=lab-management",
    );
    await waitFor(() => expect(ssoReturnMock).toHaveBeenCalledWith(LAB_REDIRECT_URI, "c-1", "s-1"));
  });

  it("OAuth 跳板登录成功 → authorize 领 code 后走回跳构造器（backend 随行）", async () => {
    localStorage.setItem("saas.api.backend", "aspnetcore");
    sessionsLoginMock.mockResolvedValue({ data: LOGIN_RESPONSE });
    authorizeMock.mockResolvedValue({ data: { code: "c-9", state: "s-9" } });
    ssoReturnMock.mockReturnValue(
      "http://localhost:5201/login?code=c-9&state=s-9&backend=aspnetcore",
    );
    renderLogin(
      "/login?client_id=lab-management&redirect_uri=" +
        encodeURIComponent(LAB_REDIRECT_URI) +
        "&state=s-9",
    );
    await fillAndSubmit();
    await waitFor(() => expect(ssoReturnMock).toHaveBeenCalledWith(LAB_REDIRECT_URI, "c-9", "s-9"));
  });
});
