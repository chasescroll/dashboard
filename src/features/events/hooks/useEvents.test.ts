import React from "react";
import { describe,expect,it } from "vitest";
import { act,renderHook,waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createTestQueryClient } from "@/test/renderWithProviders";
import { useEvents } from "./useEvents";

function createWrapper() {
  const queryClient = createTestQueryClient();
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(
      QueryClientProvider,
      { client: queryClient },
      children
    );
  };
}

describe("useEvents", () => {
  it("loads events, filters by search, and toggles sort order", async () => {
    const { result } = renderHook(() => useEvents(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.totalCount).toBe(2);
    expect(result.current.events[0].id).toBe("evt-2");

    act(() => {
      result.current.setSortOrder("oldest");
    });
    expect(result.current.events[0].id).toBe("evt-1");

    act(() => {
      result.current.setSearch("Tech");
    });
    expect(result.current.events).toHaveLength(1);
    expect(result.current.events[0].id).toBe("evt-2");
  });
});
