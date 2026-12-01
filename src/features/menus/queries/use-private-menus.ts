"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { privateMenuOptions } from "./private-menu-options";

export function usePrivateMenus() {
  const { user, role } = useAuth();
  return useQuery(privateMenuOptions(user?.id, role));
}
