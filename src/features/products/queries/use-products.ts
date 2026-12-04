"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import {
  productService,
  type ProductListParams,
} from "@/features/products/services/product.service";
import type { ProductWriteInput } from "@/features/products/types";

export const productKeys = {
  all: ["products"] as const,
  list: (params: ProductListParams) => ["products", "list", params] as const,
  infinite: (q: string, limit: number) => ["products", "infinite", q, limit] as const,
  detail: (id: string) => ["products", "detail", id] as const,
};

export function useInfiniteProducts({
  q = "",
  limit = 50,
}: {
  q?: string;
  limit?: number;
}) {
  const { isAuthenticated } = useAuth();
  return useInfiniteQuery({
    queryKey: productKeys.infinite(q, limit),
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const result = await productService.list(
        { q, page: pageParam, limit },
        signal,
      );
      if (!result.success) throw new Error("Unable to load products");
      return result;
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined,
    enabled: isAuthenticated,
  });
}

export function useProducts(params: ProductListParams) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async ({ signal }) => {
      const result = await productService.list(params, signal);
      if (!result.success) throw new Error("Unable to load products");
      return result;
    },
    enabled: isAuthenticated,
    placeholderData: (previous) => previous,
  });
}

export function useProductDetail(id: string | null) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: productKeys.detail(id ?? ""),
    queryFn: async ({ signal }) => {
      if (!id) throw new Error("Product ID is required");
      const result = await productService.getById(id, signal);
      if (!result.success) throw new Error("Unable to load product details");
      return result.data;
    },
    enabled: isAuthenticated && Boolean(id),
  });
}

export function useCreateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductWriteInput) => productService.create(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useUpdateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ProductWriteInput }) =>
      productService.update(id, data),
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.all }),
  });
}

export function useDeleteProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productService.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.all }),
  });
}
