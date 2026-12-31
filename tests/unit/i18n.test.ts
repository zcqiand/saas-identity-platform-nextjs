// i18n 核心单测（2026-12-26 六语登录试点）。
// 工程设施测试不挂功能 ID。
import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  DEMO_USERNAME_BY_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  MESSAGES,
  formatMessage,
  getLocale,
  initLocale,
  setLocale,
  t,
} from "../../src/i18n";

describe("i18n 核心（六语目录 + 持久化）", () => {
  beforeEach(() => {
    setLocale(DEFAULT_LOCALE);
    localStorage.clear();
    document.documentElement.lang = "";
  });

  it("六语目录键集合完全一致", () => {
    const baseKeys = Object.keys(MESSAGES[DEFAULT_LOCALE]).sort();
    for (const locale of LOCALES) {
      expect(Object.keys(MESSAGES[locale]).sort(), locale).toEqual(baseKeys);
    }
  });

  it("占位符集合跨语言一致", () => {
    const holders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const base = MESSAGES[DEFAULT_LOCALE] as Record<string, string>;
    for (const key of Object.keys(base)) {
      const expected = holders(base[key]);
      for (const locale of LOCALES) {
        const table = MESSAGES[locale] as Record<string, string>;
        expect(holders(table[key]), `${locale}:${key}`).toEqual(expected);
      }
    }
  });

  it("默认 zh-CN；切到 en 后 t 返回英文并写 localStorage + html lang", () => {
    expect(getLocale()).toBe("zh-CN");
    expect(t("login.title")).toBe("SaaS 多租户多应用身份平台");
    setLocale("en");
    expect(getLocale()).toBe("en");
    expect(t("login.title")).toBe("SaaS Multi-Tenant Multi-App Identity Platform");
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("六种语言标题各不相同且非空", () => {
    const titles = new Set<string>();
    for (const locale of LOCALES) {
      setLocale(locale);
      const title = t("login.title");
      expect(title.length).toBeGreaterThan(0);
      titles.add(title);
    }
    expect(titles.size).toBe(LOCALES.length);
  });

  it("initLocale 从 localStorage 恢复合法语言；非法值忽略", () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, "ja");
    initLocale();
    expect(getLocale()).toBe("ja");
    expect(document.documentElement.lang).toBe("ja");
    setLocale("zh-CN");
    localStorage.setItem(LOCALE_STORAGE_KEY, "xx-YY");
    initLocale();
    expect(getLocale()).toBe("zh-CN");
  });

  it("localStorage 缺省时从 cookie 恢复合法语言；非法 cookie 忽略", () => {
    localStorage.clear();
    document.cookie = "saas_locale=ja; path=/";
    initLocale();
    expect(getLocale()).toBe("ja");
    expect(document.documentElement.lang).toBe("ja");
    setLocale("zh-CN");
    localStorage.clear();
    document.cookie = "saas_locale=bogus; path=/";
    initLocale();
    expect(getLocale()).toBe("zh-CN");
  });

  it("文案长度预算：trim 目标键（2026-12-28 收尾批）各语不超预算", () => {
    // 预算 = trim 后正典值长度（逐键钉住）；当前超长值在 trim 前应红。
    const BUDGETS: Record<string, number> = {
      "en:clients.description": 102,
      "en:login.description.oauth": 82,
      "de:clients.description": 94,
      "de:login.description.oauth": 96,
      "de:login.description.default": 64,
      "de:login.error.locked": 53,
      "es:clients.description": 99,
      "es:login.description.oauth": 82,
      "es:login.description.default": 55,
      "es:login.title": 43,
      "es:shell.title": 43,
      "ja:clients.description": 52,
    };
    for (const [key, budget] of Object.entries(BUDGETS)) {
      const [locale, msgKey] = key.split(":") as ["en" | "ja" | "de" | "es", string];
      const value = MESSAGES[locale][msgKey as keyof (typeof MESSAGES)["en"]];
      expect(value.length, `${key} 超预算`).toBeLessThanOrEqual(budget);
    }
  });

  it("演示账号映射：zh-CN→alice，其余→alice-<小写后缀>，六键齐全", () => {
    expect(DEMO_USERNAME_BY_LOCALE["zh-CN"]).toBe("alice");
    expect(DEMO_USERNAME_BY_LOCALE["en"]).toBe("alice-en");
    expect(DEMO_USERNAME_BY_LOCALE["zh-TW"]).toBe("alice-tw");
    expect(DEMO_USERNAME_BY_LOCALE["ja"]).toBe("alice-ja");
    expect(DEMO_USERNAME_BY_LOCALE["de"]).toBe("alice-de");
    expect(DEMO_USERNAME_BY_LOCALE["es"]).toBe("alice-es");
    expect(LOCALES.every((l) => DEMO_USERNAME_BY_LOCALE[l])).toBe(true);
  });

  it("占位符参数替换与未知键回退", () => {
    expect(formatMessage("a {x} b {y}", { x: 1, y: "ok" })).toBe("a 1 b ok");
    expect(formatMessage("no params")).toBe("no params");
    expect(t("__missing__.key")).toBe("__missing__.key");
    setLocale("en");
    expect(t("login.error.backendUnreachable", { target: "nextjs", message: "boom" })).toBe(
      "Backend unreachable (nextjs): boom",
    );
  });
});
