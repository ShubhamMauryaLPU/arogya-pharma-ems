import { afterEach, describe, expect, it, vi } from "vitest";
import { customerService } from "@/features/customers/services/customer.service";

afterEach(() => vi.unstubAllGlobals());

describe("customer service", () => {
  it("lists customers from /api/customers", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      Response.json({
        success: true,
        count: 1,
        customers: [
          {
            _id: "cust-1",
            username: "ARC0001",
            name: "Asha Rao",
            email: "asha@example.com",
            phone: "9876543210",
            status: "active",
            isEmailVerified: true,
            isPhoneVerified: false,
            isActive: true,
          },
        ],
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await customerService.list();
    expect(result.count).toBe(1);
    expect(result.customers[0]?.name).toBe("Asha Rao");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/customers",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("fetches and updates a customer by id", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          user: { _id: "cust-1", name: "Asha Rao", email: "asha@example.com" },
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          message: "User updated successfully",
          user: { _id: "cust-1", name: "Asha Rao", status: "inactive", isActive: false },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const detail = await customerService.getById("cust-1");
    expect(detail.user._id).toBe("cust-1");

    const updated = await customerService.update("cust-1", {
      isActive: false,
      status: "inactive",
    });
    expect(updated.user.isActive).toBe(false);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/customers/cust-1",
      expect.objectContaining({ method: "PUT" }),
    );
  });
});
