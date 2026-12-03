import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/dal", () => ({ getVerifiedSession: vi.fn() }));
vi.mock("@/lib/api/backend", () => ({ fetchBackend: vi.fn() }));

import { getVerifiedSession } from "@/lib/auth/dal";
import { fetchBackend } from "@/lib/api/backend";
import { PATCH as toggleMenuStatus } from "@/app/api/menus/[id]/route";
import { GET as getAllMenus } from "@/app/api/menus/all/route";
import { POST as assignMenus } from "@/app/api/menus/assign/route";
import { POST as copyMenus } from "@/app/api/menus/copy/route";
import { GET as getRoles } from "@/app/api/roles/route";
import {
  buildMenuTree,
  filterMenuTreeByUserType,
} from "@/features/menus/utils/menu-tree";

function jsonRequest(path: string, method: string, body: object) {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function mockAdminSession() {
  vi.mocked(getVerifiedSession).mockResolvedValue({
    role: "admin",
    accessToken: "admin-token",
    user: { id: "admin-1" },
  } as Awaited<ReturnType<typeof getVerifiedSession>>);
}

beforeEach(() => vi.resetAllMocks());

describe("menu management API routes", () => {
  it("requires admin authorization for status, assign, and copy endpoints", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({
      role: "staff",
      accessToken: "staff-token",
      user: { id: "staff-1" },
    } as Awaited<ReturnType<typeof getVerifiedSession>>);

    expect(
      (
        await toggleMenuStatus(
          jsonRequest("/api/menus/m1", "PATCH", { isActive: false }),
          {
            params: Promise.resolve({ id: "m1" }),
          },
        )
      ).status,
    ).toBe(403);

    expect(
      (
        await assignMenus(
          jsonRequest("/api/menus/assign", "POST", {
            roleIds: ["r1"],
            menuIds: ["m1"],
          }),
        )
      ).status,
    ).toBe(403);

    expect(
      (
        await copyMenus(
          jsonRequest("/api/menus/copy", "POST", {
            sourceRoleId: "r1",
            targetRoleId: "r2",
            replace: true,
          }),
        )
      ).status,
    ).toBe(403);

    expect(fetchBackend).not.toHaveBeenCalled();
  });

  it("proxies PATCH /api/menus/[id] to update active status", async () => {
    mockAdminSession();
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true }));

    const response = await toggleMenuStatus(
      jsonRequest("/api/menus/m1", "PATCH", { isActive: false }),
      {
        params: Promise.resolve({ id: "m1" }),
      },
    );

    expect(response.status).toBe(200);
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/menu/m1", {
      method: "PATCH",
      accessToken: "admin-token",
      body: JSON.stringify({ isActive: false }),
    });
  });

  it("proxies POST /api/menus/assign for single and bulk role assignment", async () => {
    mockAdminSession();
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true }));

    const payload = { roleIds: ["r1", "r2"], menuIds: ["m1", "m2"] };
    const response = await assignMenus(
      jsonRequest("/api/menus/assign", "POST", payload),
    );

    expect(response.status).toBe(200);
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/menu/assign", {
      method: "POST",
      accessToken: "admin-token",
      body: JSON.stringify(payload),
    });
  });

  it("proxies POST /api/menus/copy with replace flag", async () => {
    mockAdminSession();
    vi.mocked(fetchBackend).mockResolvedValue(Response.json({ success: true }));

    const payload = { sourceRoleId: "r1", targetRoleId: "r2", replace: true };
    const response = await copyMenus(
      jsonRequest("/api/menus/copy", "POST", payload),
    );

    expect(response.status).toBe(200);
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/menu/copy", {
      method: "POST",
      accessToken: "admin-token",
      body: JSON.stringify(payload),
    });
  });

  it("requires admin authorization and proxies GET /api/menus/all", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({
      role: "staff",
      accessToken: "staff-token",
      user: { id: "staff-1" },
    } as Awaited<ReturnType<typeof getVerifiedSession>>);

    const forbidden = await getAllMenus(
      new NextRequest("http://localhost/api/menus/all"),
    );
    expect(forbidden.status).toBe(403);
    expect(fetchBackend).not.toHaveBeenCalled();

    mockAdminSession();
    const backendPayload = {
      success: true,
      data: { employee: [], customer: [] },
    };
    vi.mocked(fetchBackend).mockResolvedValue(Response.json(backendPayload));

    const ok = await getAllMenus(
      new NextRequest("http://localhost/api/menus/all"),
    );
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual(backendPayload);
    expect(fetchBackend).toHaveBeenCalledWith(
      "/api/v1/menu/all",
      expect.objectContaining({
        method: "GET",
        accessToken: "admin-token",
      }),
    );
  });

  it("unwraps { success, message, data } from GET /api/v1/role/employees", async () => {
    mockAdminSession();
    const roles = [{ _id: "r1", name: "AD", label: "Admin" }];
    vi.mocked(fetchBackend).mockResolvedValue(
      Response.json({
        success: true,
        message: "Employee roles retrieved successfully",
        data: roles,
      }),
    );

    const response = await getRoles(
      new NextRequest("http://localhost/api/roles?scope=employees"),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, roles });
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/role/employees", {
      method: "GET",
      accessToken: "admin-token",
    });
  });
});

describe("buildMenuTree", () => {
  it("groups flat menus by parent, preserves inactive items, and sorts by sequence", () => {
    const tree = buildMenuTree([
      {
        _id: "child-2",
        label: "Products",
        position: "sidebar",
        visibility: "private",
        userType: "employee",
        parent: "parent-1",
        level: 1,
        sequence: 2,
        isActive: true,
      },
      {
        _id: "parent-1",
        label: "Catalogue",
        position: "sidebar",
        visibility: "private",
        userType: "employee",
        parent: null,
        level: 0,
        sequence: 2,
        isActive: true,
      },
      {
        _id: "dash-inactive",
        label: "Dashboard",
        position: "sidebar",
        visibility: "private",
        userType: "employee",
        parent: null,
        level: 0,
        sequence: 1,
        isActive: false,
      },
      {
        _id: "child-1",
        label: "Categories",
        position: "sidebar",
        visibility: "private",
        userType: "employee",
        parent: "parent-1",
        level: 1,
        sequence: 1,
        isActive: true,
      },
    ]);

    expect(tree.map((node) => node._id)).toEqual(["dash-inactive", "parent-1"]);
    expect(tree[0].isActive).toBe(false);
    expect(tree[1].children.map((child) => child._id)).toEqual([
      "child-1",
      "child-2",
    ]);
  });

  it("filters menu trees by userType", () => {
    const tree = buildMenuTree([
      {
        _id: "emp-1",
        label: "Dashboard",
        position: "sidebar",
        visibility: "private",
        userType: "employee",
        parent: null,
        level: 0,
        sequence: 1,
      },
      {
        _id: "cust-1",
        label: "Orders",
        position: "sidebar",
        visibility: "private",
        userType: "customer",
        parent: null,
        level: 0,
        sequence: 2,
      },
      {
        _id: "pub-1",
        label: "Home",
        position: "topbar",
        visibility: "public",
        userType: null,
        parent: null,
        level: 0,
        sequence: 3,
      },
    ]);

    expect(filterMenuTreeByUserType(tree, "employee").map((n) => n._id)).toEqual(["emp-1"]);
    expect(filterMenuTreeByUserType(tree, "customer").map((n) => n._id)).toEqual(["cust-1"]);
    expect(filterMenuTreeByUserType(tree, "none").map((n) => n._id)).toEqual(["pub-1"]);
    expect(filterMenuTreeByUserType(tree, "all").map((n) => n._id)).toEqual([
      "emp-1",
      "cust-1",
      "pub-1",
    ]);
  });
});
