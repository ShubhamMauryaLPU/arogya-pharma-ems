import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { canAccessArea, getRoleHomePath, getWorkspacePath, safeMenuPath } from "@/lib/auth/rbac";
import { getWorkspacePagePath, isPageWithinMenu } from "@/features/workspace/routing";
import { filterPrivateMenuTree, resolvePrivateMenuTree } from "@/features/menus/private-navigation";
import { menuKeys } from "@/features/menus/queries/private-menu-options";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return { ...actual, connection: vi.fn().mockResolvedValue(undefined) };
});
vi.mock("@/lib/auth/dal", () => ({ getVerifiedSession: vi.fn(), requireAuth: vi.fn() }));
vi.mock("@/lib/api/backend", () => ({ fetchBackend: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(`redirect:${path}`); }, notFound: () => { throw new Error("not-found"); } }));
vi.mock("@/features/workspace/page-registry", () => ({ workspacePages: {
  "admin:/dashboard": () => null, "employee:/dashboard": () => null,
  "common:/profile": () => null, "common:/security": () => null,
} }));

import { fetchBackend } from "@/lib/api/backend";
import { getVerifiedSession, requireAuth } from "@/lib/auth/dal";
import { WorkspacePage } from "@/features/workspace/workspace-page";
import { GET as rolesGet, POST as rolesPost } from "@/app/api/roles/route";

const role = { name: "warehouse_manager", label: "Warehouse Manager", menuBasePath: "/operations/warehouse" };
const fixed = { _id: "dashboard", label: "Dashboard", url: "/dashboard", visibility: "private", userType: "employee",
  position: "sidebar", parent: null, sequence: 1, level: 0, children: [] };

describe("database-defined workspaces", () => {
  it("builds shared URLs from role metadata without a role-name map", () => {
    expect(getRoleHomePath(role)).toBe("/operations/warehouse/dashboard");
    expect(getWorkspacePath(role, "/employees/abc?tab=profile")).toBe("/operations/warehouse/employees/abc?tab=profile");
    expect(getWorkspacePath(role, "/operations/warehouse/dashboard")).toBe("/operations/warehouse/dashboard");
    expect(getRoleHomePath({ ...role, menuBasePath: null })).toBe("/dashboard");
    expect(getRoleHomePath({ ...role, menuBasePath: "/" })).toBe("/dashboard");
    expect(canAccessArea(role.name, "employee")).toBe(true);
    expect(canAccessArea(role.name, "admin")).toBe(false);
  });
  it.each(["//evil.example", "/../admin", "/%2e%2e/admin", "/%252e%252e/admin", "/%2fexample.com", "/ops\\admin", "javascript:alert(1)"])("rejects unsafe menu URL %s", path => {
    expect(safeMenuPath(path)).toBeUndefined();
    expect(getWorkspacePath(role, path)).toBe("/unauthorized");
  });
  it("does not confuse a different workspace or a sibling menu with the assigned one", () => {
    expect(getWorkspacePagePath(role, "/operations/warehouse/dashboard")).toBe("/dashboard");
    expect(getWorkspacePagePath(role, "/operations/warehouse-other/dashboard")).toBeNull();
    expect(getWorkspacePagePath(role, "/admin/dashboard")).toBeNull();
    expect(isPageWithinMenu("/orders/order-1", "/orders")).toBe(true);
    expect(isPageWithinMenu("/orders-other", "/orders")).toBe(false);
  });
  it("keeps cached menu suffixes unchanged and resolves sidebar/topbar links only for rendering", () => {
    const menus = filterPrivateMenuTree([fixed], role.name);
    expect(menus[0].url).toBe("/dashboard");
    expect(resolvePrivateMenuTree(menus, role)[0].url).toBe("/operations/warehouse/dashboard");
    expect(menus[0].url).toBe("/dashboard");
    expect(menuKeys.private("employee", role.name, "sidebar", "/old")).not.toEqual(menuKeys.private("employee", role.name, "sidebar", role.menuBasePath));
  });
});

describe("workspace page authorization", () => {
  beforeEach(() => {
    vi.mocked(requireAuth).mockResolvedValue({ user: { id: "employee", role, userType: "employee" }, role: role.name, accessToken: "verified-token" } as Awaited<ReturnType<typeof requireAuth>>);
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true, data: [fixed] }));
  });
  it("opens the shared dashboard under a nested custom prefix", async () => {
    const result = await WorkspacePage({ params: Promise.resolve({ workspace: ["operations", "warehouse", "dashboard"] }) });
    expect(result).toBeDefined();
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/menu/private?format=tree", { method: "GET", accessToken: "verified-token" });
  });
  it("denies direct access to an unassigned page", async () => {
    await expect(WorkspacePage({ params: Promise.resolve({ workspace: ["operations", "warehouse", "reports"] }) })).rejects.toThrow("redirect:/unauthorized");
  });
  it("treats a shared admin prefix as routing metadata, not an admin grant", async () => {
    vi.mocked(requireAuth).mockResolvedValue({ user: { id: "employee", role: { ...role, menuBasePath: "/admin" }, userType: "employee" }, role: role.name, accessToken: "verified-token" } as Awaited<ReturnType<typeof requireAuth>>);
    await expect(WorkspacePage({ fixedPath: "/dashboard", legacyPath: "/admin/dashboard" })).resolves.toBeDefined();
    await expect(WorkspacePage({ fixedPath: "/roles", legacyPath: "/admin/roles" })).rejects.toThrow("redirect:/unauthorized");
  });
  it("does not grant admin pages to a custom employee role", async () => {
    await expect(WorkspacePage({ params: Promise.resolve({ workspace: ["operations", "warehouse", "roles"] }) })).rejects.toThrow("redirect:/unauthorized");
  });
  it("canonicalizes a legacy URL without looping for root prefixes", async () => {
    await expect(WorkspacePage({ fixedPath: "/dashboard", legacyPath: "/employee/dashboard" })).rejects.toThrow("redirect:/operations/warehouse/dashboard");
    vi.mocked(requireAuth).mockResolvedValue({ user: { id: "employee", role: { ...role, menuBasePath: null }, userType: "employee" }, role: role.name, accessToken: "verified-token" } as Awaited<ReturnType<typeof requireAuth>>);
    await expect(WorkspacePage({ fixedPath: "/dashboard", legacyPath: "/dashboard" })).resolves.toBeDefined();
  });
});

describe("role API schema integration", () => {
  beforeEach(() => vi.resetAllMocks());
  const request = () => new NextRequest("http://localhost/api/roles", { method: "POST", body: JSON.stringify({
    name: role.name, label: role.label, menuBasePath: role.menuBasePath, loginEnabled: true, menus: ["dashboard"],
  }) });
  it.each(["admin", "super_admin"])("allows %s to list and create roles with a prefix and menus only", async adminRole => {
    vi.mocked(getVerifiedSession).mockResolvedValue({ role: adminRole, accessToken: "token", user: { id: "admin" } } as Awaited<ReturnType<typeof getVerifiedSession>>);
    vi.mocked(fetchBackend).mockResolvedValueOnce(Response.json([{ _id: "new-role", ...role }]))
      .mockResolvedValueOnce(Response.json({ _id: "new-role", ...role, menus: ["dashboard"], permissions: [] }, { status: 201 }));
    const listed = await rolesGet();
    expect((await listed.json()).roles[0].menuBasePath).toBe(role.menuBasePath);
    const created = await rolesPost(request());
    expect(created.status).toBe(201);
    expect((await created.json()).role.permissions).toEqual([]);
    const body = JSON.parse(vi.mocked(fetchBackend).mock.calls[1][1]!.body as string);
    expect(body.menuBasePath).toBe(role.menuBasePath);
    expect(body.menus).toEqual(["dashboard"]);
    expect(body).not.toHaveProperty("permissions");
  });
  it("rejects role-management writes by non-admin employee roles", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({ role: role.name, accessToken: "token", user: { id: "employee" } } as Awaited<ReturnType<typeof getVerifiedSession>>);
    expect((await rolesPost(request())).status).toBe(403);
    expect(fetchBackend).not.toHaveBeenCalled();
  });
});
