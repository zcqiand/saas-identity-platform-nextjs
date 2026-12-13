// OAuth 回跳 URL 构造（code+state+backend 单点）。
//
// 2026-12-13 人裁（回传 backend 参数接线）：saas 登录页切换器的选择随 OAuth
// 回跳以 ?backend=<key> 传给 RP——lab-nextjs 为接收端正典（RP 在 state 校验
// 通过后落地自家 lab.api.backend，并按既有记账链对新后端重走 SSO）。此前用户
// 在 saas 登录页（5101）选的后端只作用于 saas 家族，对 lab 无效（2026-12-09
// idpAxios 同源钉死批已把跳板流登录 POST 钉回同源，本参数补齐 RP 侧联动）。
//
// backend 取调用时切换器实时值（getSelectedBackend()）：客户端恒有值（真默认
// nextjs 归一）；SSR 返回 "" → 省略键，RP 保持现状。
import { getSelectedBackend } from "@/api/backend-config";

export function buildSsoReturnUrl(redirectUri: string, code: string, state: string): string {
  const target = new URL(redirectUri);
  target.searchParams.set("code", code);
  if (state) target.searchParams.set("state", state);
  const backend = getSelectedBackend();
  if (backend) target.searchParams.set("backend", backend);
  return target.toString();
}
