"use client";

import { useAuth } from "@/context/auth-context";
import { useTheme } from "@/context/theme-context";

/** Topbar actions that only expand their children (no command of their own). */
const GROUP_ACTIONS: ReadonlySet<string> = new Set(["openAppearance"]);
const LOGOUT_ACTIONS: ReadonlySet<string> = new Set(["logout", "signOut"]);

export const isGroupAction = (action?: string) => Boolean(action && GROUP_ACTIONS.has(action));
export const isLogoutAction = (action?: string) => Boolean(action && LOGOUT_ACTIONS.has(action));

export interface TopbarActionHandler {
  run: () => void | Promise<void>;
  /** Defined for option-style actions (e.g. theme) to show the current choice. */
  selected?: boolean;
}

/**
 * Maps menu `action` keys from the menus collection to client-side behavior.
 * Unknown actions resolve to `undefined` so the UI can ignore them safely.
 */
export function useTopbarActions(): (action?: string) => TopbarActionHandler | undefined {
  const { logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const handlers: Record<string, TopbarActionHandler> = {
    setDarkTheme: { run: () => setTheme("dark"), selected: resolvedTheme === "dark" },
    setLightTheme: { run: () => setTheme("light"), selected: resolvedTheme === "light" },
    logout: { run: logout },
    signOut: { run: logout },
  };

  return (action) => (action && Object.hasOwn(handlers, action) ? handlers[action] : undefined);
}
