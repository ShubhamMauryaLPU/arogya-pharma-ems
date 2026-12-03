"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useAuth } from "@/context/auth-context";
import { getWorkspacePath } from "@/lib/auth/rbac";

/** href is the menu/page suffix, not a hardcoded role URL. */
export function WorkspaceLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { user } = useAuth();
  return <Link {...props} href={getWorkspacePath(user?.role, href)} />;
}
