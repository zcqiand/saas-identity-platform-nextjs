// 登录页减负（2026-12-31 用户定）——切换器收右上角/演示账号单行跟随语言/
// 删后端解释句。切换器面不挂功能 ID（1.A⑯ 先例）。
// mock 骨架与 login-i18n.test.tsx 同形（vi.hoisted + PointerEvent polyfill）。
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import LoginPage from "../../src/app/login/page";
import { DEFAULT_LOCALE, setLocale } from "../../src/i18n";

const { sessionsLoginMock, authorizeMock, toastError } = vi.hoisted(() => ({
  sessionsLoginMock: vi.fn(),
  authorizeMock: vi.fn(),
  toastError: vi.fn(),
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
  toast: { error: toastError, success: vi.fn() },
  Toaster: () => null,
}));

beforeAll(() => {
  if (!window.PointerEvent) {
    class PointerEventPolyfill extends MouseEvent {
      pointerType: string;
      pointerId: number;
      constructor(type: string, params: PointerEventInit = {}) {
        super(type, params);
        this.pointerType = params.pointerType ?? "";
        this.pointerId = params.pointerId ?? 0;
      }
    }
    (window as { PointerEvent?: unknown }).PointerEvent = PointerEventPolyfill;
  }
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.HTMLElement.prototype.hasPointerCapture = () => false;
  window.HTMLElement.prototype.releasePointerCapture = () => {};
});

function renderLogin(url = "/login?client_id=cid-test") {
  window.history.replaceState({}, "", url);
  return render(
    <TestProviders>
      <LoginPage />
    </TestProviders>,
  );
}

function openLanguageMenu() {
  const root = screen.getByTestId("language-switcher");
  const trigger = root.querySelector("button");
  expect(trigger).toBeTruthy();
  fireEvent.pointerDown(trigger as HTMLElement, {
    button: 0,
    ctrlKey: false,
    pointerType: "mouse",
  });
}

function pickLanguage(code: string) {
  openLanguageMenu();
  fireEvent.click(screen.getByTestId(`language-option-${code}`));
}

beforeEach(() => {
  sessionsLoginMock.mockReset();
  authorizeMock.mockReset();
  toastError.mockReset();
  setLocale(DEFAULT_LOCALE);
  localStorage.clear();
  document.documentElement.lang = "zh-CN";
  window.history.replaceState({}, "", "/login");
  cleanup();
});

describe("登录页减负（2026-12-31）", () => {
  it("en 下演示账号 chip=alice-en，点击填进用户名框", async () => {
    renderLogin();
    pickLanguage("en");
    await waitFor(() =>
      expect(screen.getByText("Sign in to the admin console")).toBeTruthy(),
    );
    const chip = screen.getByTestId("demo-account-chip");
    expect(chip.textContent).toBe("alice-en");
    fireEvent.click(chip);
    expect((screen.getByLabelText(/Username/) as HTMLInputElement).value).toBe("alice-en");
  });

  it("OAuth 回跳态渲染 oauth 短文案（default 文案不出现）", () => {
    renderLogin(
      "/login?code=c1&redirect_uri=https%3A%2F%2Flab-nextjs.xiangru.uk%2Flogin&client_id=cid-test",
    );
    expect(screen.getByText("通过 SSO 登录后自动返回")).toBeTruthy();
    expect(screen.queryByText("登录管理控制台")).toBeNull();
  });

  it("解释句已删：后端模式提示句与旧演示账号三行盒不复存在", () => {
    renderLogin();
    expect(screen.queryByText(/后端模式（/)).toBeNull();
    expect(screen.queryByText(/演示账号/)).toBeNull();
    // 新单行演示区在：演示前缀 + chip + 密码
    expect(screen.getByText("演示")).toBeTruthy();
    expect(screen.getByTestId("demo-account-chip").textContent).toBe("alice");
    expect(screen.getByText("dev123456")).toBeTruthy();
  });

  it("无效 ?locale=xx 忽略保持中文默认", () => {
    renderLogin("/login?client_id=cid-test&locale=xx");
    expect(screen.getByText("SaaS 多租户多应用身份平台")).toBeTruthy();
  });
});
