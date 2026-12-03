import { dehydrate, hydrate, type DehydratedState, type QueryClient } from "@tanstack/react-query";
import { filterPrivateMenuTree } from "../private-navigation";
import { menuKeys, PRIVATE_MENU_GC_TIME } from "./private-menu-options";
import type { MenuPosition } from "../types";

export const MENU_CACHE_STORAGE_KEY = "arogya_ems_private_menus_v2";
const CACHE_VERSION = 2;

interface PersistedMenuPayload {
  version: number;
  state: DehydratedState;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isPrivateMenuKey(queryKey: unknown): queryKey is ReturnType<typeof menuKeys.private> {
  return (
    Array.isArray(queryKey) &&
    queryKey.length === 6 &&
    queryKey[0] === menuKeys.all[0] &&
    queryKey[1] === menuKeys.privateAll[1] &&
    typeof queryKey[2] === "string" &&
    queryKey[2].length > 0 &&
    typeof queryKey[3] === "string" &&
    queryKey[3].length > 0 &&
    (queryKey[4] === "sidebar" || queryKey[4] === "topbar") &&
    (queryKey[5] === null || typeof queryKey[5] === "string")
  );
}

/** Persist successful private menu queries to sessionStorage so hard reloads keep the cache. */
export function persistPrivateMenuCache(client: QueryClient) {
  const storage = getStorage();
  if (!storage) return;

  const now = Date.now();
  const state = dehydrate(client, {
    shouldDehydrateQuery: (query) =>
      isPrivateMenuKey(query.queryKey) &&
      query.state.status === "success" &&
      now - query.state.dataUpdatedAt < PRIVATE_MENU_GC_TIME,
  });

  try {
    if (state.queries.length === 0) {
      storage.removeItem(MENU_CACHE_STORAGE_KEY);
      return;
    }
    const payload: PersistedMenuPayload = { version: CACHE_VERSION, state };
    storage.setItem(MENU_CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or serialization errors.
  }
}

export function clearPersistedPrivateMenus() {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(MENU_CACHE_STORAGE_KEY);
    storage.removeItem("arogya_ems_private_menus_v1");
  } catch {
    // Ignore storage access errors.
  }
}

/** Restore valid cached private menus into the QueryClient preserving original dataUpdatedAt. */
export function hydratePrivateMenuCache(client: QueryClient) {
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.removeItem("arogya_ems_private_menus_v1");
    const raw = storage.getItem(MENU_CACHE_STORAGE_KEY);
    if (!raw) return;

    const parsed = JSON.parse(raw) as Partial<PersistedMenuPayload> | null;
    if (parsed?.version !== CACHE_VERSION || !Array.isArray(parsed.state?.queries)) {
      clearPersistedPrivateMenus();
      return;
    }

    const now = Date.now();
    const validQueries = parsed.state.queries.flatMap((entry) => {
      if (!entry || !isPrivateMenuKey(entry.queryKey)) return [];
      const updatedAt = entry.state?.dataUpdatedAt;
      if (
        entry.state?.status !== "success" ||
        typeof updatedAt !== "number" ||
        !Number.isFinite(updatedAt) ||
        now - updatedAt < 0 ||
        now - updatedAt >= PRIVATE_MENU_GC_TIME ||
        !Array.isArray(entry.state.data)
      ) {
        return [];
      }
      const role = entry.queryKey[3];
      const position = entry.queryKey[4] as MenuPosition;
      return [{
        ...entry,
        state: {
          ...entry.state,
          data: filterPrivateMenuTree(entry.state.data, role, position),
        },
      }];
    });

    if (validQueries.length === 0) {
      clearPersistedPrivateMenus();
      return;
    }

    hydrate(
      client,
      { mutations: [], queries: validQueries },
      {
        defaultOptions: {
          queries: {
            gcTime: PRIVATE_MENU_GC_TIME,
          },
        },
      },
    );
  } catch {
    clearPersistedPrivateMenus();
  }
}

export function subscribePrivateMenuCache(client: QueryClient) {
  return client.getQueryCache().subscribe((event) => {
    if (event?.query?.queryKey?.[0] === menuKeys.all[0]) {
      persistPrivateMenuCache(client);
    }
  });
}
