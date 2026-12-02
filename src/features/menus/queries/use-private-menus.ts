"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import type { MenuPosition } from "../types";
import { privateMenuOptions } from "./private-menu-options";

export function usePrivateMenus(position: MenuPosition = "sidebar") {
  const { user, role } = useAuth();
  return useQuery(privateMenuOptions(user?.id, role, position));
}
