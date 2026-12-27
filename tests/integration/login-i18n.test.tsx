// 登录页六语切换（2026-12-26 试点）——切换器面不挂功能 ID（1.A⑯ 先例）。
// 默认 zh-CN，保持既有中文文案断言与选择器不变。
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TestProviders } from "../state-helpers";
import LoginPage from "../../src/app/login/page";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, setLocale } from "../../src/i18n";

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

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("登录页六语切换器", () => {
  it("默认 zh-CN：中文文案 + 切换器显示简体中文", () => {
    renderLogin();
    expect(screen.getByText("SaaS 多租户多应用身份平台")).toBeTruthy();
    expect(screen.getByLabelText(/用户名/)).toBeTruthy();
    expect(screen.getByLabelText(/密码/)).toBeTruthy();
    expect(screen.getByTestId("language-switcher").textContent).toContain("简体中文");
  });

  it("切到 English：标题/标签/按钮变英文，localStorage 持久化 + html lang=en", async () => {
    renderLogin();
    pickLanguage("en");
    await waitFor(() =>
      expect(screen.getByText("SaaS Multi-Tenant Multi-App Identity Platform")).toBeTruthy(),
    );
    expect(screen.getByLabelText(/Username/)).toBeTruthy();
    expect(screen.getByLabelText(/^Password$/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByTestId("language-switcher").textContent).toContain("English");
  });

  it("其余四语逐一切换都能渲染对应标题", async () => {
    renderLogin();
    const expected: Record<string, { title: string; name: string }> = {
      "zh-TW": { title: "SaaS 多租戶多應用身分平台", name: "繁體中文" },
      ja: {
        title: "SaaS マルチテナント・マルチアプリ ID プラットフォーム",
        name: "日本語",
      },
      de: {
        title: "SaaS Identity-Plattform für mehrere Mandanten und Apps",
        name: "Deutsch",
      },
      es: {
        title: "Plataforma de identidad SaaS multiinquilino y multiaplicación",
        name: "Español",
      },
    };
    for (const [code, { title, name }] of Object.entries(expected)) {
      pickLanguage(code);
      await waitFor(() => expect(screen.getByText(title)).toBeTruthy());
      expect(screen.getByTestId("language-switcher").textContent).toContain(name);
    }
  });

  it("切到 English 后缺 clientId 的 toast 也走英文文案", async () => {
    vi.stubEnv("NEXT_PUBLIC_LOGIN_CLIENT_ID", "");
    renderLogin("/login");
    pickLanguage("en");
    await waitFor(() =>
      expect(screen.getByText("SaaS Multi-Tenant Multi-App Identity Platform")).toBeTruthy(),
    );
    fireEvent.submit(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(String(toastError.mock.calls[0]?.[0])).toContain("Missing clientId");
  });

  it("切到 English 后后端切换器菜单标题同步翻译", async () => {
    renderLogin();
    pickLanguage("en");
    await waitFor(() =>
      expect(screen.getByText("SaaS Multi-Tenant Multi-App Identity Platform")).toBeTruthy(),
    );
    const badge = screen.getByTestId("backend-badge");
    const trigger = badge.querySelector("button");
    fireEvent.pointerDown(trigger as HTMLElement, {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    });
    expect(screen.getByText("Switch backend")).toBeTruthy();
  });

  it("URL 带 ?locale=ja → mount 应用日语并持久化", async () => {
    renderLogin("/login?client_id=cid-test&locale=ja");
    await waitFor(() =>
      expect(
        screen.getByText("SaaS マルチテナント・マルチアプリ ID プラットフォーム"),
      ).toBeTruthy(),
    );
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("ja");
    expect(document.documentElement.lang).toBe("ja");
  });
});
