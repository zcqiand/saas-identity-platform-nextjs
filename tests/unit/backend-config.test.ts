// 1.A⑯ 切换器登录页收口批（2026-12-09 人裁）：注册表七栈全量 + 真默认 nextjs。
// 形状镜像 saas-react tests/unit/backend-config.test.ts（正典同构）；
// 1.A⑯ 新增：DEFAULT_BACKEND_KEY 归一（浏览器未选/无效 key → nextjs；SSR 仍 "" 保同源 env 语义）。
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BACKENDS,
  DEFAULT_BACKEND_KEY,
  SELECTABLE_BACKENDS,
  getApiBaseUrl,
  getSelectedBackend,
  resolveSelectedBackendUrl,
  setSelectedBackend,
} from "../../src/api/backend-config";

const EXPECTED_KEYS = [
  "nextjs",
  "aspnetcore",
  "springboot",
  "rails",
  "fastapi",
  "laravel",
  "go",
] as const;

const EXPECTED_DEV_PORTS: Record<string, string> = {
  nextjs: "http://localhost:5101",
  aspnetcore: "http://localhost:5104",
  springboot: "http://localhost:5105",
  rails: "http://localhost:5106",
  fastapi: "http://localhost:5107",
  laravel: "http://localhost:5110",
  go: "http://localhost:5111",
};

describe("1.A⑯ backend-config — 七栈注册表 + 真默认 nextjs", () => {
  beforeEach(() => {
    localStorage.removeItem("saas.api.backend");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("注册表恰为七栈且顺序稳定（CT TARGETS 全契约管理后端）", () => {
    expect(BACKENDS.map((b) => b.key)).toEqual([...EXPECTED_KEYS]);
  });

  it("dev 端口表 = multi-repo-family §6（5101/5104/5105/5106/5107/5110/5111）", () => {
    for (const b of BACKENDS) {
      expect(b.baseUrl).toBe(EXPECTED_DEV_PORTS[b.key]);
    }
  });

  it("prod 域名 = saas-<stack>.xiangru.uk", () => {
    for (const b of BACKENDS) {
      expect(b.prodBaseUrl).toBe(`https://saas-${b.key}.xiangru.uk`);
    }
  });

  it("SELECTABLE_BACKENDS 暴露全部七栈", () => {
    expect(SELECTABLE_BACKENDS.map((b) => b.key)).toEqual([...EXPECTED_KEYS]);
  });

  it("resolveSelectedBackendUrl dev 档返回 localhost 端口", () => {
    expect(resolveSelectedBackendUrl("rails")).toBe("http://localhost:5106");
    expect(resolveSelectedBackendUrl("unknown-stack")).toBe("");
  });

  it("DEFAULT_BACKEND_KEY = nextjs（2026-12-09 人裁：真默认，非 env 默认项）", () => {
    expect(DEFAULT_BACKEND_KEY).toBe("nextjs");
  });

  it('浏览器未选择时 getSelectedBackend 归一到 nextjs（不再是 ""）', () => {
    expect(getSelectedBackend()).toBe("nextjs");
  });

  it("localStorage 存了已下线的无效 key 也归一到 nextjs", () => {
    localStorage.setItem("saas.api.backend", "legacy-nginx");
    expect(getSelectedBackend()).toBe("nextjs");
  });

  it("显式选择仍被尊重（rails）", () => {
    setSelectedBackend("rails");
    expect(getSelectedBackend()).toBe("rails");
  });

  it('setSelectedBackend("") 重置后落回默认 nextjs', () => {
    setSelectedBackend("rails");
    setSelectedBackend("");
    expect(getSelectedBackend()).toBe("nextjs");
  });

  it('SSR（无 window/localStorage）仍返回 ""——服务端取数保持同源 env 语义不被归一', () => {
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("localStorage", undefined);
    expect(getSelectedBackend()).toBe("");
  });

  it("getApiBaseUrl 浏览器默认档 = nextjs dev 端口（真默认生效）", () => {
    expect(getApiBaseUrl()).toBe("http://localhost:5101");
  });

  it("getApiBaseUrl 显式选择 rails 后指向 5106", () => {
    setSelectedBackend("rails");
    expect(getApiBaseUrl()).toBe("http://localhost:5106");
  });
});
