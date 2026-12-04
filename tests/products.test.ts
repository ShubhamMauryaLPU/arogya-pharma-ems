import { afterEach, describe, expect, it, vi } from "vitest";
import { productService } from "@/features/products/services/product.service";

afterEach(() => vi.unstubAllGlobals());

describe("product service", () => {
  it("lists paginated products with search query", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      Response.json({
        success: true,
        data: [
          {
            _id: "prod-1",
            name: "Paracetamol 500mg",
            brand: "Cipla",
            category: "Pain Relief",
            dosageForm: "tablet",
            prescriptionRequired: false,
            price: 25,
            sku: "SKU-001",
          },
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await productService.list({ page: 1, limit: 20, q: "para" });
    expect(result.data[0]?.name).toBe("Paracetamol 500mg");
    expect(result.pagination.total).toBe(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/products?page=1&limit=20&q=para",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("fetches product detail by id", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {
          _id: "prod-1",
          name: "Paracetamol 500mg",
          brand: "Cipla",
          category: "Pain Relief",
          dosageForm: "tablet",
          prescriptionRequired: false,
          price: 25,
          sku: "SKU-001",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const detail = await productService.getById("prod-1");
    expect(detail.data._id).toBe("prod-1");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/products/prod-1",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("creates, updates, and deletes a product", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ success: true, data: { _id: "prod-2", name: "Crocin" } }),
      )
      .mockResolvedValueOnce(
        Response.json({ success: true, data: { _id: "prod-2", name: "Crocin 500" } }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const created = await productService.create({
      name: "Crocin",
      brand: "GSK",
      category: "Pain Relief",
      sku: "SKU-2",
      dosageForm: "tablet",
      price: 30,
      prescriptionRequired: false,
    });
    expect(created.data._id).toBe("prod-2");

    const updated = await productService.update("prod-2", {
      name: "Crocin 500",
      brand: "GSK",
      category: "Pain Relief",
      sku: "SKU-2",
      dosageForm: "tablet",
      price: 32,
      prescriptionRequired: false,
    });
    expect(updated.data.name).toBe("Crocin 500");

    await productService.remove("prod-2");
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "/api/products/prod-2",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
