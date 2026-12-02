import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import {
  hydratePrivateMenuCache,
  subscribePrivateMenuCache,
} from "@/features/menus/queries/menu-cache-persistence";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (count, error) =>
          !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 1,
      },
      mutations: { retry: false },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  // Never share a QueryClient between server requests.
  if (typeof window === "undefined") return makeQueryClient();

  // Preserve the browser cache if React retries an initial suspended render.
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
    hydratePrivateMenuCache(browserQueryClient);
    subscribePrivateMenuCache(browserQueryClient);
  }
  return browserQueryClient;
}
