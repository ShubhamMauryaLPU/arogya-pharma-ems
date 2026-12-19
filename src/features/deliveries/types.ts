export type DeliveryStatus =
  | "unassigned"
  | "assigned"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "failed"
  | "returned"
  | "cancelled";

export type DeliveryMode = "standard" | "instant";

export interface TrackingPoint {
  lat: number;
  lng: number;
  updatedAt?: string;
  accuracy?: number | null;
}

export interface TrackingSummaryItem {
  orderId: string;
  orderNumber: string;
  status: DeliveryStatus;
  deliveryMode: DeliveryMode;
}

export interface TrackingQueueResponse {
  canDrive: boolean;
  canAssign: boolean;
  deliveries: TrackingSummaryItem[];
}

export interface AssignableRider {
  _id: string;
  name: string;
  username?: string;
}

export interface DeliveryTrackingDetail {
  orderId: string;
  orderNumber: string;
  deliveryMode: DeliveryMode;
  status: DeliveryStatus;
  riderId: string | null;
  location: TrackingPoint | null;
  destination: {
    city: string;
    postalCode: string;
    coordinates: { lat: number; lng: number } | null;
  } | null;
  driver: {
    address: string;
    cashDue: number | null;
    proofRequirements: {
      pickupPhotoRequired: boolean;
      deliveryPhotoRequired: boolean;
      deliveryOtpRequired: boolean;
    };
  } | null;
  checkpoints: { status: DeliveryStatus; timestamp: string }[];
  failureReason: string | null;
}

export interface PublishLocationInput {
  lat: number;
  lng: number;
  accuracy: number;
  capturedAt: number;
}

export interface AssignRiderInput {
  rider: string;
  deliveryMode: DeliveryMode;
}

export interface UpdateDeliveryStatusInput {
  status: "picked_up" | "out_for_delivery" | "delivered" | "failed" | "returned";
  photos?: string[];
  cashCollected?: boolean;
  code?: string;
  reason?: string;
}
