// Test helper: wrap a node with all v0.3.0 providers
// (QueryClient + TenantProvider + SelectionProvider)
//
// v0.4.0（ADR-0014）：删 BackendProvider（runtime 切换已废弃）。
//
// 用法：
//   render(<TestProviders><MyComponent /></TestProviders>);
//
// 测试设置 localStorage 时，TenantProvider 的 lazy initializer 会同步从 localStorage hydrate。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { fireEvent } from "@testing-library/react";
import { TenantProvider } from "../src/state/tenant-context";
import { SelectionProvider } from "../src/state/selection-context";

// === 批 24 simplify：每文件一份的 queryResult/mutStub/openMenu 收敛至此 ===
// 局部 vi.mock() 用的 orval hook 形态桩——新 mock 直接 import，别再复制。
// QueryObserverResult 桩（组件读 isPending/isLoading 分叉渲染，两者都给 false）
export function queryResult(data: unknown) {
  return {
    data,
    isPending: false,
    isLoading: false,
    isFetching: false,
    isError: false,
    error: null,
    refetch: () => Promise.resolve(),
  };
}

// UseMutationResult 桩
export function mutStub() {
  return {
    mutate: () => {},
    mutateAsync: async () => ({ data: {} }),
    isPending: false,
    reset: () => {},
  };
}

// Radix DropdownMenu jsdom 开菜单：PointerEvent 缺失，pointerDown 触发（login.test 同款手势）
export function openDropdownMenu(trigger: HTMLElement) {
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" });
}

export function TestProviders({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return (
    <QueryClientProvider client={queryClient}>
      <TenantProvider>
        <SelectionProvider>{children}</SelectionProvider>
      </TenantProvider>
    </QueryClientProvider>
  );
}

// 兼容旧 export 名（部分测试还在 import）
export { TenantProvider, useTenant } from "../src/state/tenant-context";
export { SelectionProvider, useSelection } from "../src/state/selection-context";
