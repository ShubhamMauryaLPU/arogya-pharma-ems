import { apiClient } from "@/lib/api/client";

export interface InventoryBatch {
  _id: string;
  product: string;
  productDetails?: { name: string; sku: string } | null;
  batchNumber: string;
  warehouseCode?: string | null;
  expiryDate: string;
  quantity: number;
  reservedQuantity?: number;
  availableQuantity?: number;
  isActive: boolean;
  quarantineReason?: string | null;
}

export interface InventoryMovement {
  _id: string;
  type: "receipt" | "reserve" | "release" | "dispatch" | "quarantine";
  quantityDelta: number;
  reservedQuantityDelta: number;
  reason: string;
  createdAt: string;
}

export interface StockReceipt {
  product: string;
  batchNumber: string;
  warehouseCode?: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  mrp?: number;
  supplierName?: string;
  location?: string;
}

interface InventoryResponse<T> {
  success: true;
  message: string;
  data: T;
}

const base = "/api/inventory";
// Both inventory GET endpoints return at most 100 rows and use the last _id as the cursor.
export function nextInventoryCursor<T extends { _id: string }>(page: T[]) {
  return page.length === 100 ? page.at(-1)?._id : undefined;
}

function withQuery(path: string, params: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  return query.size ? path + "?" + query : path;
}

export const inventoryApi = {
  batches: (warehouseCode: string, after?: string, signal?: AbortSignal) =>
    apiClient<InventoryResponse<InventoryBatch[]>>(
      withQuery(base, { warehouseCode, after, includeProduct: "true" }), { signal },
    ).then(response => response.data),
  movements: (id: string, after?: string, signal?: AbortSignal) => {
    const path = base + "/" + encodeURIComponent(id) + "/movements";
    return apiClient<InventoryResponse<InventoryMovement[]>>(
      withQuery(path, { after }), { signal },
    ).then(response => response.data);
  },
  receive: (data: StockReceipt) =>
    apiClient<InventoryResponse<InventoryBatch>>(base, {
      method: "POST",
      body: JSON.stringify(data),
    }).then(response => response.data),
  quarantine: (id: string, reason: string) =>
    apiClient<InventoryResponse<null>>(base + "/" + encodeURIComponent(id) + "/quarantine", {
      method: "PATCH",
      body: JSON.stringify(reason ? { reason } : {}),
    }),
};
