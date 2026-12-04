import { apiClient } from "@/lib/api/client";
import type {
  ProductDetailResponse,
  ProductsListResponse,
  ProductWriteInput,
} from "@/features/products/types";

export interface ProductListParams {
  page?: number;
  limit?: number;
  q?: string;
}

export const productService = {
  list: (params: ProductListParams = {}, signal?: AbortSignal) => {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.q?.trim()) query.set("q", params.q.trim());
    const qs = query.toString();
    return apiClient<ProductsListResponse>(
      qs ? `/api/products?${qs}` : "/api/products",
      { signal },
    );
  },

  getById: (id: string, signal?: AbortSignal) =>
    apiClient<ProductDetailResponse>(
      `/api/products/${encodeURIComponent(id)}`,
      { signal },
    ),

  create: (data: ProductWriteInput) =>
    apiClient<ProductDetailResponse>("/api/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: ProductWriteInput) =>
    apiClient<ProductDetailResponse>(
      `/api/products/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    ),

  remove: (id: string) =>
    apiClient<{ success: boolean } | null>(
      `/api/products/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    ),
};
