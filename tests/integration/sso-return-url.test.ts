// buildSsoReturnUrl 单测——OAuth 回跳 URL 构造（backend 参数发送端）。
//
// 2026-12-13 人裁（回传 backend 参数接线）：saas 登录页切换器的选择随 OAuth
// 回跳以 ?backend=<key> 传给 RP（lab-nextjs 为接收端正典，RP 接住写自家
// lab.api.backend）。切换器面不挂功能 ID（1.A⑯ 人裁先例：dev 诊断工具）。
import { beforeEach, describe, expect, it } from "vitest";
import { buildSsoReturnUrl } from "../../src/lib/sso-return-url";
import { DEFAULT_LOCALE, setLocale } from "../../src/i18n";

describe("buildSsoReturnUrl（OAuth 回跳构造，backend 参数发送端）", () => {
  beforeEach(() => {
    setLocale(DEFAULT_LOCALE);
    localStorage.clear();
  });

  it("未选择时 backend=真默认 nextjs，code/state 原样透传", () => {
    expect(buildSsoReturnUrl("http://localhost:5201/login", "c-1", "s-1")).toBe(
      "http://localhost:5201/login?code=c-1&state=s-1&backend=nextjs",
    );
  });

  it("切换器选 aspnetcore → 回跳带 backend=aspnetcore", () => {
    localStorage.setItem("saas.api.backend", "aspnetcore");
    const url = new URL(buildSsoReturnUrl("http://localhost:5201/login", "c-1", "s-1"));
    expect(url.searchParams.get("backend")).toBe("aspnetcore");
    expect(url.searchParams.get("code")).toBe("c-1");
    expect(url.searchParams.get("state")).toBe("s-1");
  });

  it("state 空 → 省略 state 键（与既有回跳形状一致），backend 仍带", () => {
    const url = new URL(buildSsoReturnUrl("http://localhost:5201/login", "c-1", ""));
    expect(url.searchParams.get("state")).toBeNull();
    expect(url.searchParams.get("backend")).toBe("nextjs");
    expect(url.searchParams.get("code")).toBe("c-1");
  });

  it("默认 zh-CN 省略 locale 键（URL 形状不变）；非默认语言回跳带 locale=<code>", () => {
    const def = new URL(buildSsoReturnUrl("http://localhost:5201/login", "c-1", "s-1"));
    expect(def.searchParams.get("locale")).toBeNull();
    setLocale("en");
    const en = new URL(buildSsoReturnUrl("http://localhost:5201/login", "c-1", "s-1"));
    expect(en.searchParams.get("locale")).toBe("en");
    expect(en.searchParams.get("backend")).toBe("nextjs");
  });
});
