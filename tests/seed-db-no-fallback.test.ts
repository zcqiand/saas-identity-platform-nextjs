// @vitest-environment node
// scripts/seed-db.mjs DATABASE_URL 兜底默认护栏钉（2026-12-06 人批收账①）。
// 背景：main-guard 修 CI 假红（run 47581956791）时发现 56 行
// `process.env.DATABASE_URL ?? "postgresql://…/saas_dev"` 违反禁 env 兜底纪律
// （suite CLAUDE.md §2，2026-08-28 漂移事故）——兜底默认正是 CI 假红的放大器：
// 本机 gate 每次顺带重灌 saas_dev 的副作用同源。prod 侧 deploy/docker-entrypoint.sh
// 16-19 行已先于 seed-db fail-fast（缺 DATABASE_URL 即 exit 1），本脚本自身兜底
// 属冗余且有害。钉面=静态护栏：兜底形状出现即红，fail-fast 报错文案点名键名。
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../scripts/seed-db.mjs", import.meta.url), "utf-8");

describe("seed-db DATABASE_URL fail-fast（禁 env 兜底）", () => {
  it('无兜底默认连接串（?? "postgresql://…" 形状禁止）', () => {
    expect(SRC).not.toMatch(/\?\?\s*["'`]postgres(?:ql)?:\/\//);
  });

  it("CLI 直跑缺 DATABASE_URL 的报错点名该键（fail-fast 文案钉面）", () => {
    expect(SRC).toMatch(/DATABASE_URL(?: 未设置| is required)/);
  });
});
