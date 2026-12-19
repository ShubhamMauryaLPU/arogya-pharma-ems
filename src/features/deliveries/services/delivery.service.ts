import { apiClient } from "@/lib/api/client";
import type {
  AssignableRider,
  AssignRiderInput,
  DeliveryTrackingDetail,
  PublishLocationInput,
  TrackingQueueResponse,
  UpdateDeliveryStatusInput,
} from "@/features/deliveries/types";

export const deliveryService = {
  listTracking: (orderNumber?: string, signal?: AbortSignal) => {
    const qs = orderNumber
      ? `?orderNumber=${encodeURIComponent(orderNumber.trim().toUpperCase())}`
      : "";
    return apiClient<TrackingQueueResponse>(`/api/deliveries/tracking${qs}`, {
      signal,
    });
  },

  getTrackingDetail: (orderId: string, signal?: AbortSignal) =>
    apiClient<DeliveryTrackingDetail>(
      `/api/deliveries/${encodeURIComponent(orderId)}/tracking`,
      { signal },
    ),

  listRiders: (signal?: AbortSignal) =>
    apiClient<AssignableRider[]>("/api/deliveries/riders", { signal }),

  assignRider: (orderId: string, payload: AssignRiderInput) =>
    apiClient<void>(`/api/deliveries/${encodeURIComponent(orderId)}/assign`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  publishLocation: (orderId: string, payload: PublishLocationInput) =>
    apiClient<void>(`/api/deliveries/${encodeURIComponent(orderId)}/location`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  updateStatus: (orderId: string, payload: UpdateDeliveryStatusInput) =>
    apiClient<void>(`/api/deliveries/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};
