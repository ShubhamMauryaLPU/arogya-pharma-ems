import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Card } from "@/components/ui/card";
import { requireAuth } from "@/lib/auth/dal";
import {
  canAccessArea,
  getRoleHomePath,
  getWorkspacePath,
  normalizeEmployeeRole,
  safeMenuPath,
} from "@/lib/auth/rbac";
import { fetchBackend } from "@/lib/api/backend";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";
import { filterPrivateMenuTree } from "@/features/menus/private-navigation";
import type { MenuTreeNode } from "@/features/menus/types";
import { getAdminModule } from "@/features/admin/modules";
import { workspacePages } from "./page-registry";
import { getWorkspacePagePath, isPageWithinMenu } from "./routing";

const assignedMenus = cache(async () => {
  const session = await requireAuth();
  const response = await fetchBackend(`${BACKEND_ENDPOINTS.MENUS_PRIVATE}?format=tree`, {
    method: "GET", accessToken: session.accessToken,
  });
  if (!response.ok) throw new Error("Unable to verify assigned navigation. Please try again.");
  const body = await response.json();
  if (body.success !== true || !Array.isArray(body.data)) throw new Error("Invalid menu response");
  return filterPrivateMenuTree(body.data, session.role);
});

function flatten(menus: MenuTreeNode[]): MenuTreeNode[] {
  return menus.flatMap(menu => [menu, ...flatten(menu.children)]);
}

export async function WorkspacePage({ fixedPath, legacyPath, params }: {
  fixedPath?: string;
  legacyPath?: string;
  params?: Promise<{ workspace: string[] }>;
}) {
  await connection();
  const session = await requireAuth();
  const pathname = params ? `/${(await params).workspace.map(encodeURIComponent).join("/")}` : legacyPath;
  const pagePath = fixedPath ?? (pathname ? getWorkspacePagePath(session.user.role, pathname) : null);
  if (!pagePath || !safeMenuPath(pagePath)) notFound();
  if (pagePath === "/") redirect(getRoleHomePath(session.user.role));
  const canonical = getWorkspacePath(session.user.role, pagePath);
  if (canonical === "/unauthorized") redirect("/unauthorized");
  if (fixedPath && pathname && canonical !== pathname) redirect(canonical);

  const admin = canAccessArea(session.role, "admin");
  const moduleKey = pagePath.split("/")[1];
  const adminOnly = ["admins", "departments", "roles", "company", "menus"].includes(moduleKey);
  if (adminOnly && !admin) redirect("/unauthorized");
  // Self-service pages retain their existing employee access. Module pages
  // additionally require an assigned menu; URLs do not confer API privileges.
  const normalizedRole = normalizeEmployeeRole(session.role);
  const deliveryTrackingRole =
    pagePath === "/deliveries" &&
    normalizedRole !== null &&
    ["admin", "super_admin", "staff", "delivery_partner"].includes(normalizedRole);
  const selfService =
    ["/profile", "/security", "/attendance", "/team"].includes(pagePath) ||
    deliveryTrackingRole;
  const menus = selfService ? [] : flatten(await assignedMenus());
  const assigned = menus.find(menu => menu.url && isPageWithinMenu(pagePath, menu.url));
  if (!selfService && !assigned) redirect("/unauthorized");

  const area = ["/profile", "/security"].includes(pagePath) ? "common" : admin ? "admin" : "employee";
  let key = `${area}:${pagePath}` as keyof typeof workspacePages;
  let id = "";
  const detail = /^\/(employees|departments)\/([^/]+)$/.exec(pagePath);
  if (detail && !["add", "create"].includes(detail[2])) {
    key = `admin:/${detail[1]}/[id]` as keyof typeof workspacePages;
    id = decodeURIComponent(detail[2]);
  }
  const Page = workspacePages[key];
  if (Page) return <Page params={Promise.resolve({ id })} />;
  if (pagePath === "/attendance") {
    const Attendance = workspacePages["employee:/attendance"];
    return <Attendance />;
  }
  if (pagePath === "/team") {
    const Team = workspacePages["employee:/team"];
    return <Team />;
  }
  if (!assigned) notFound();
  const section = getAdminModule(moduleKey);
  return <div className="space-y-6">
    <div><h1 className="text-2xl font-bold">{section?.title ?? assigned.label}</h1>
      {section && <p className="mt-2 text-sm text-zinc-500">{section.description}</p>}</div>
    <Card title="Management tools coming soon">
      <p className="text-sm text-zinc-500">The management tools for this section are not connected yet.</p>
    </Card>
  </div>;
}
