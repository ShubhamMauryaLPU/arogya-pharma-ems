"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deliveryService } from "@/features/deliveries/services/delivery.service";
import type {
  AssignRiderInput,
  PublishLocationInput,
  UpdateDeliveryStatusInput,
} from "@/features/deliveries/types";

export const deliveryKeys = {
  all: ["deliveries"] as const,
  queue: (orderNumber: string) => ["deliveries", "queue", orderNumber] as const,
  detail: (orderId: string) => ["deliveries", "detail", orderId] as const,
  riders: () => ["deliveries", "riders"] as const,
};

export function useTrackingDeliveries(orderNumber = "") {
  return useQuery({
    queryKey: deliveryKeys.queue(orderNumber),
    queryFn: ({ signal }) =>
      deliveryService.listTracking(orderNumber || undefined, signal),
    refetchInterval: 15_000,
    retry: false,
  });
}

export function useDeliveryTrackingDetail(orderId: string | null) {
  return useQuery({
    queryKey: deliveryKeys.detail(orderId ?? ""),
    queryFn: ({ signal }) => deliveryService.getTrackingDetail(orderId!, signal),
    enabled: Boolean(orderId),
    refetchInterval: 8_000,
    retry: false,
  });
}

export function useAssignableRiders(enabled: boolean) {
  return useQuery({
    queryKey: deliveryKeys.riders(),
    queryFn: ({ signal }) => deliveryService.listRiders(signal),
    enabled,
    retry: false,
  });
}

export function useAssignRider(orderId: string | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignRiderInput) =>
      deliveryService.assignRider(orderId!, payload),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: deliveryKeys.all });
    },
  });
}

export function useUpdateDeliveryStatus(orderId: string | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateDeliveryStatusInput) =>
      deliveryService.updateStatus(orderId!, payload),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: deliveryKeys.all });
    },
  });
}

export function usePublishRiderLocation(orderId: string | null) {
  return useMutation({
    mutationFn: (payload: PublishLocationInput) =>
      deliveryService.publishLocation(orderId!, payload),
  });
}
