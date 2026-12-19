"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useAssignableRiders,
  useAssignRider,
  useDeliveryTrackingDetail,
  usePublishRiderLocation,
  useTrackingDeliveries,
  useUpdateDeliveryStatus,
} from "@/features/deliveries/queries/use-deliveries";
import type {
  DeliveryMode,
  DeliveryStatus,
  UpdateDeliveryStatusInput,
} from "@/features/deliveries/types";
import { DeliveryMap } from "./delivery-map";

const STATUS_TRANSITIONS: Record<
  string,
  Array<UpdateDeliveryStatusInput["status"]>
> = {
  assigned: ["picked_up"],
  picked_up: ["out_for_delivery"],
  out_for_delivery: ["delivered", "failed"],
  failed: ["out_for_delivery", "returned"],
};

const ACTION_LABELS: Record<UpdateDeliveryStatusInput["status"], string> = {
  picked_up: "Confirm pickup",
  out_for_delivery: "Start delivery (out for delivery)",
  delivered: "Confirm handoff & delivery",
  failed: "Report failed attempt",
  returned: "Confirm return to pharmacy",
};

function statusTone(
  status: DeliveryStatus,
): "success" | "warning" | "danger" | "neutral" {
  switch (status) {
    case "delivered":
      return "success";
    case "out_for_delivery":
    case "picked_up":
    case "assigned":
      return "warning";
    case "failed":
    case "returned":
    case "cancelled":
      return "danger";
    default:
      return "neutral";
  }
}

function formatStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
}

function formatTimestamp(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image file"));
    };
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.readAsDataURL(file);
  });
}

export function DeliveryTrackingConsole() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const queueQuery = useTrackingDeliveries(appliedSearch);
  const deliveries = queueQuery.data?.deliveries ?? [];
  const canDrive = Boolean(queueQuery.data?.canDrive);
  const canAssign = Boolean(queueQuery.data?.canAssign);

  const activeOrderId =
    selectedOrderId && deliveries.some((d) => d.orderId === selectedOrderId)
      ? selectedOrderId
      : (deliveries[0]?.orderId ?? null);

  const detailQuery = useDeliveryTrackingDetail(activeOrderId);
  const detail = detailQuery.data ?? null;

  const ridersQuery = useAssignableRiders(canAssign);
  const assignMutation = useAssignRider(activeOrderId);
  const statusMutation = useUpdateDeliveryStatus(activeOrderId);
  const publishLocationMutation = usePublishRiderLocation(activeOrderId);

  const [selectedRider, setSelectedRider] = useState("");
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>("standard");

  const [nextStatus, setNextStatus] = useState<
    UpdateDeliveryStatusInput["status"] | ""
  >("");
  const [handoffCode, setHandoffCode] = useState("");
  const [cashCollected, setCashCollected] = useState(false);
  const [failureReason, setFailureReason] = useState("");
  const [proofPhotos, setProofPhotos] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);

  const [sharingOrderId, setSharingOrderId] = useState<string | null>(null);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastPingAtRef = useRef(0);

  const effectiveNextStatus = (() => {
    if (!detail) return "";
    const options = STATUS_TRANSITIONS[detail.status] ?? [];
    if (nextStatus && options.includes(nextStatus)) return nextStatus;
    return options[0] ?? "";
  })();

  const effectiveRiderId =
    selectedRider || detail?.riderId || ridersQuery.data?.[0]?._id || "";

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined") {
        navigator.geolocation?.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  function stopSharingLocation() {
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation?.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharingOrderId(null);
  }

  function toggleLocationSharing() {
    if (!activeOrderId) return;
    if (sharingOrderId === activeOrderId) {
      stopSharingLocation();
      setLocationMessage("Stopped sharing live GPS location.");
      return;
    }

    if (typeof window === "undefined" || !window.isSecureContext) {
      setLocationMessage("Live location sharing requires HTTPS or localhost.");
      return;
    }
    if (!navigator.geolocation) {
      setLocationMessage("Geolocation is unavailable in this browser.");
      return;
    }

    stopSharingLocation();
    setSharingOrderId(activeOrderId);
    setLocationMessage("Starting live GPS tracking…");

    watchIdRef.current = navigator.geolocation.watchPosition(
      async ({ coords, timestamp }) => {
        const now = Date.now();
        if (now - lastPingAtRef.current < 5_000) return;
        lastPingAtRef.current = now;
        try {
          await publishLocationMutation.mutateAsync({
            lat: coords.latitude,
            lng: coords.longitude,
            accuracy: Math.max(0, coords.accuracy ?? 0),
            capturedAt: timestamp || now,
          });
          setLocationMessage(
            `Live GPS shared at ${new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}`,
          );
          void detailQuery.refetch();
        } catch (err) {
          setLocationMessage(
            err instanceof Error ? err.message : "Failed to send GPS ping.",
          );
        }
      },
      (geoError) => {
        stopSharingLocation();
        setLocationMessage(geoError.message || "Unable to read GPS location.");
      },
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 10_000 },
    );
  }

  async function handleAssignSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveRiderId) return;
    setActionError(null);
    try {
      await assignMutation.mutateAsync({
        rider: effectiveRiderId,
        deliveryMode: selectedMode,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not assign driver.",
      );
    }
  }

  async function handleStatusSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!effectiveNextStatus) return;
    setActionError(null);

    try {
      const payload: UpdateDeliveryStatusInput = {
        status: effectiveNextStatus,
        ...(proofPhotos.length ? { photos: proofPhotos } : {}),
        ...(effectiveNextStatus === "delivered"
          ? {
              cashCollected,
              ...(detail?.driver?.proofRequirements.deliveryOtpRequired
                ? { code: handoffCode.trim() }
                : {}),
            }
          : {}),
        ...(effectiveNextStatus === "failed" || effectiveNextStatus === "returned"
          ? { reason: failureReason.trim() }
          : {}),
      };
      await statusMutation.mutateAsync(payload);
      setHandoffCode("");
      setCashCollected(false);
      setFailureReason("");
      setProofPhotos([]);
      if (effectiveNextStatus !== "out_for_delivery") {
        stopSharingLocation();
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not update delivery status.",
      );
    }
  }

  async function handlePhotoFiles(files: FileList | null) {
    if (!files || files.length === 0) {
      setProofPhotos([]);
      return;
    }
    try {
      const encoded = await Promise.all(
        Array.from(files).slice(0, 3).map(fileToBase64),
      );
      setProofPhotos(encoded);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to read photo files.",
      );
    }
  }

  const transitionOptions = detail ? STATUS_TRANSITIONS[detail.status] ?? [] : [];
  const needsPhoto = Boolean(
    detail?.driver &&
      ((effectiveNextStatus === "picked_up" &&
        detail.driver.proofRequirements.pickupPhotoRequired) ||
        (effectiveNextStatus === "delivered" &&
          detail.driver.proofRequirements.deliveryPhotoRequired)),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <Card
        title="Active Deliveries"
        description={
          canDrive
            ? "Your assigned delivery orders"
            : "Live orders across dispatch & riders"
        }
        action={
          <Button
            type="button"
            variant="secondary"
            onClick={() => void queueQuery.refetch()}
            disabled={queueQuery.isFetching}
          >
            Refresh
          </Button>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedSearch(searchInput.trim().toUpperCase());
          }}
          className="mb-4 flex gap-2"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search ORD-…"
            aria-label="Search order number"
            className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-3 py-1.5 font-mono text-xs uppercase outline-none focus:border-emerald-600 dark:border-zinc-800 dark:bg-zinc-950"
          />
          <Button type="submit" variant="secondary">
            Find
          </Button>
        </form>

        {queueQuery.isLoading ? (
          <p className="text-sm text-zinc-500">Loading active deliveries…</p>
        ) : queueQuery.isError ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            {queueQuery.error instanceof Error
              ? queueQuery.error.message
              : "Unable to load deliveries."}
          </p>
        ) : deliveries.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No active deliveries found.
          </p>
        ) : (
          <ul className="space-y-2">
            {deliveries.map((item) => {
              const selected = item.orderId === activeOrderId;
              return (
                <li key={item.orderId}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(item.orderId);
                      setActionError(null);
                      setNextStatus("");
                    }}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      selected
                        ? "border-emerald-700 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30"
                        : "border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold">
                        {item.orderNumber}
                      </span>
                      <Badge tone={statusTone(item.status)}>
                        {formatStatus(item.status)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Mode: {item.deliveryMode}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="space-y-6">
        {!activeOrderId ? (
          <Card title="Delivery Details">
            <p className="text-sm text-zinc-500">
              Select an order from the queue to inspect live driver location, assign a rider, or update delivery status.
            </p>
          </Card>
        ) : detailQuery.isLoading ? (
          <Card title="Delivery Details">
            <p className="text-sm text-zinc-500">Loading tracking details…</p>
          </Card>
        ) : detailQuery.isError || !detail ? (
          <Card title="Delivery Details">
            <p className="text-sm text-red-600 dark:text-red-400">
              {detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Unable to load delivery tracking."}
            </p>
          </Card>
        ) : (
          <>
            <Card
              title={detail.orderNumber}
              description={
                detail.destination
                  ? `${detail.destination.city} · PIN ${detail.destination.postalCode} · ${detail.deliveryMode} delivery`
                  : `${detail.deliveryMode} delivery`
              }
              action={
                <Badge tone={statusTone(detail.status)}>
                  {formatStatus(detail.status)}
                </Badge>
              }
            >
              <div className="space-y-4">
                {actionError && (
                  <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {actionError}
                  </div>
                )}

                <DeliveryMap
                  destination={detail.destination?.coordinates ?? null}
                  location={detail.location}
                />

                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {detail.location?.updatedAt
                    ? `Driver GPS last updated ${formatTimestamp(detail.location.updatedAt)}`
                    : "Waiting for live driver GPS coordinates (shared while out for delivery)."}
                </p>

                {detail.failureReason && (
                  <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    Failure / return reason: {detail.failureReason}
                  </div>
                )}
              </div>
            </Card>

            {canAssign && (
              <Card
                title="Staff / Admin Driver Assignment"
                description="Assign a delivery partner and choose Standard or Instant (live customer map) tracking."
              >
                <form
                  onSubmit={handleAssignSubmit}
                  className="grid gap-4 sm:grid-cols-3"
                >
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Delivery Partner
                    </label>
                    <select
                      value={effectiveRiderId}
                      onChange={(e) => setSelectedRider(e.target.value)}
                      required
                      className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      {(ridersQuery.data ?? []).map((rider) => (
                        <option key={rider._id} value={rider._id}>
                          {rider.name}
                          {rider.username ? ` (${rider.username})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Delivery Mode
                    </label>
                    <select
                      value={selectedMode}
                      onChange={(e) =>
                        setSelectedMode(e.target.value as DeliveryMode)
                      }
                      className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <option value="standard">
                        Standard — milestone updates
                      </option>
                      <option value="instant">
                        Instant — live customer map
                      </option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <Button
                      type="submit"
                      variant="accent"
                      disabled={assignMutation.isPending || !effectiveRiderId}
                      className="w-full"
                    >
                      {assignMutation.isPending
                        ? "Assigning…"
                        : "Save assignment"}
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {canDrive && detail.driver && (
              <Card
                title="Driver Actions & Live GPS Sharing"
                description={detail.driver.address}
              >
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <div>
                      <p className="font-medium">
                        {detail.driver.cashDue !== null
                          ? `Collect Cash on Delivery: ₹${detail.driver.cashDue.toFixed(2)}`
                          : "Prepaid order (no cash due)"}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {detail.driver.proofRequirements.deliveryOtpRequired
                          ? "8-digit customer handoff code required at delivery."
                          : "Driver confirmation handoff."}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {detail.destination?.coordinates && (
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${detail.destination.coordinates.lat},${detail.destination.coordinates.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                        >
                          Directions ↗
                        </a>
                      )}
                      {detail.status === "out_for_delivery" && (
                        <Button
                          type="button"
                          variant={
                            sharingOrderId === activeOrderId
                              ? "danger"
                              : "accent"
                          }
                          onClick={toggleLocationSharing}
                        >
                          {sharingOrderId === activeOrderId
                            ? "Stop GPS sharing"
                            : "Share live GPS"}
                        </Button>
                      )}
                    </div>
                  </div>

                  {locationMessage && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {locationMessage}
                    </p>
                  )}

                  {transitionOptions.length > 0 && (
                    <form
                      onSubmit={handleStatusSubmit}
                      className="space-y-4 border-t border-zinc-200 pt-4 dark:border-zinc-800"
                    >
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                          Next delivery status
                        </label>
                        <select
                          value={effectiveNextStatus}
                          onChange={(e) =>
                            setNextStatus(
                              e.target.value as UpdateDeliveryStatusInput["status"],
                            )
                          }
                          className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                        >
                          {transitionOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {ACTION_LABELS[opt]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {needsPhoto && (
                        <div>
                          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                            Proof photos (JPEG or PNG, max 3)
                          </label>
                          <input
                            type="file"
                            accept="image/jpeg,image/png"
                            multiple
                            required
                            onChange={(e) =>
                              void handlePhotoFiles(e.target.files)
                            }
                            className="block w-full text-xs"
                          />
                        </div>
                      )}

                      {effectiveNextStatus === "delivered" && (
                        <div className="space-y-3">
                          {detail.driver.proofRequirements.deliveryOtpRequired && (
                            <div>
                              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                Customer&apos;s 8-digit handoff code
                              </label>
                              <input
                                value={handoffCode}
                                onChange={(e) =>
                                  setHandoffCode(e.target.value.replace(/\D/g, ""))
                                }
                                pattern="\d{8}"
                                maxLength={8}
                                required
                                placeholder="12345678"
                                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-950"
                              />
                            </div>
                          )}
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={cashCollected}
                              onChange={(e) =>
                                setCashCollected(e.target.checked)
                              }
                              required
                            />
                            <span>Cash collected from customer</span>
                          </label>
                        </div>
                      )}

                      {(effectiveNextStatus === "failed" ||
                        effectiveNextStatus === "returned") && (
                        <div>
                          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                            Reason
                          </label>
                          <textarea
                            value={failureReason}
                            onChange={(e) => setFailureReason(e.target.value)}
                            maxLength={500}
                            rows={2}
                            required
                            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                          />
                        </div>
                      )}

                      <Button
                        type="submit"
                        variant="accent"
                        disabled={statusMutation.isPending}
                      >
                        {statusMutation.isPending
                          ? "Updating…"
                          : "Save delivery status"}
                      </Button>
                    </form>
                  )}
                </div>
              </Card>
            )}

            <Card title="Checkpoint History">
              {detail.checkpoints.length === 0 ? (
                <p className="text-sm text-zinc-500">No checkpoints recorded yet.</p>
              ) : (
                <ol className="divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
                  {[...detail.checkpoints].reverse().map((cp, idx) => (
                    <li
                      key={`${cp.status}-${cp.timestamp}-${idx}`}
                      className="flex items-center justify-between gap-4 py-2.5"
                    >
                      <span className="font-medium">
                        {formatStatus(cp.status)}
                      </span>
                      <time
                        dateTime={cp.timestamp}
                        className="font-mono text-xs text-zinc-500"
                      >
                        {formatTimestamp(cp.timestamp)}
                      </time>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
