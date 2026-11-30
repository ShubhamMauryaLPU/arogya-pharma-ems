import type { ReactNode } from "react";
import { requireRoleArea } from "@/app/_lib/dal";
import type { RoleArea } from "@/app/_types";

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
