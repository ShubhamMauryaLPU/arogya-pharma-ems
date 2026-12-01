import type { ReactNode } from "react";
import { requireRoleArea } from "@/lib/auth/dal";
import type { RoleArea } from "@/features/auth/types";

/** Server-side authorization guard used inside <Suspense> within role layouts. */
export async function RoleGate({
  area,
  children,
}: {
  area: RoleArea;
  children: ReactNode;
}) {
  await requireRoleArea(area);
  return <>{children}</>;
}
