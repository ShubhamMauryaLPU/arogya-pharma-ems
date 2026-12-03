import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/dal", () => ({ getVerifiedSession: vi.fn() }));
vi.mock("@/lib/api/backend", () => ({ fetchBackend: vi.fn() }));

import { getVerifiedSession } from "@/lib/auth/dal";
import { fetchBackend } from "@/lib/api/backend";
import { PUT } from "@/app/api/employees/[id]/route";
import { buildProfileUpdateInput } from "@/features/auth/components/profile-content";

function putRequest(id: string, body: object) {
  return new NextRequest(`http://localhost/api/employees/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => vi.resetAllMocks());

describe("employee profile PUT endpoint", () => {
  it("allows an employee to update their own profile", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({
      role: "staff",
      accessToken: "staff-token",
      user: { id: "emp-1" },
    } as Awaited<ReturnType<typeof getVerifiedSession>>);
    vi.mocked(fetchBackend).mockResolvedValue(
      Response.json({ success: true, employee: { _id: "emp-1", name: "Updated Name" } }),
    );

    const payload = { name: "Updated Name", phone: "9876543210" };
    const response = await PUT(putRequest("emp-1", payload), {
      params: Promise.resolve({ id: "emp-1" }),
    });

    expect(response.status).toBe(200);
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/emp/emp-1", {
      method: "PUT",
      accessToken: "staff-token",
      body: JSON.stringify(payload),
    });
  });

  it("rejects non-admin updates to another employee's profile", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({
      role: "staff",
      accessToken: "staff-token",
      user: { id: "emp-1" },
    } as Awaited<ReturnType<typeof getVerifiedSession>>);

    const response = await PUT(putRequest("emp-2", { name: "Other" }), {
      params: Promise.resolve({ id: "emp-2" }),
    });

    expect(response.status).toBe(403);
    expect(fetchBackend).not.toHaveBeenCalled();
  });

  it("allows admins to update any employee profile", async () => {
    vi.mocked(getVerifiedSession).mockResolvedValue({
      role: "admin",
      accessToken: "admin-token",
      user: { id: "admin-1" },
    } as Awaited<ReturnType<typeof getVerifiedSession>>);
    vi.mocked(fetchBackend).mockResolvedValue(
      Response.json({ success: true, employee: { _id: "emp-2", name: "Updated" } }),
    );

    const response = await PUT(putRequest("emp-2", { name: "Updated" }), {
      params: Promise.resolve({ id: "emp-2" }),
    });

    expect(response.status).toBe(200);
    expect(fetchBackend).toHaveBeenCalledWith("/api/v1/emp/emp-2", {
      method: "PUT",
      accessToken: "admin-token",
      body: JSON.stringify({ name: "Updated" }),
    });
  });
});

describe("buildProfileUpdateInput", () => {
  it("trims text fields and converts blank optional fields to null", () => {
    expect(
      buildProfileUpdateInput({
        name: "  Priya Nair  ",
        aliasName: "   ",
        avatar: " https://cdn.example.com/avatar.jpg ",
        phone: " 9876543210 ",
        gender: "",
        dob: "",
        authPreference: "otp",
        designation: " Lead Pharmacist ",
        workLocation: "",
      }),
    ).toEqual({
      name: "Priya Nair",
      aliasName: null,
      avatar: "https://cdn.example.com/avatar.jpg",
      phone: "9876543210",
      gender: null,
      dob: null,
      authPreference: "otp",
      designation: "Lead Pharmacist",
      workLocation: null,
    });
  });
});
