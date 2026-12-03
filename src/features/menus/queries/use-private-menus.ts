"use client";

import { useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { resolvePrivateMenuTree } from "../private-navigation";
import type { MenuPosition } from "../types";
import { privateMenuOptions } from "./private-menu-options";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useHydrated() {
  return useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
}

export function usePrivateMenus(position: MenuPosition = "sidebar") {
  const { user, role } = useAuth();
  const hydrated = useHydrated();
  return useQuery(
    { ...privateMenuOptions(
      hydrated ? user?.id : undefined,
      hydrated ? role : undefined,
      position,
      user?.role.menuBasePath ?? null,
    ),
    select: (menus) => resolvePrivateMenuTree(menus, user?.role),
    },
  );
}
