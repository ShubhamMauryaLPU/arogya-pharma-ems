import { DeliveryTrackingConsole } from "@/features/deliveries/components/delivery-tracking-console";

export default function CommonDeliveriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Driver &amp; Delivery Tracking</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Track active deliveries, monitor live driver GPS positions, assign riders, and update delivery status.
        </p>
      </div>
      <DeliveryTrackingConsole />
    </div>
  );
}
