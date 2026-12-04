"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  History,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { USER_ROLE } from "@/features/auth/types";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { formatDate } from "@/lib/utils/format";
import {
  inventoryApi,
  nextInventoryCursor,
  type InventoryBatch,
  type InventoryMovement,
} from "./api";
import { StockReceiptForm } from "./stock-receipt-form";

const inventoryKey = ["inventory"] as const;
const expiryFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

type Action =
  | { type: "receive" }
  | { type: "history" | "quarantine"; batch: InventoryBatch };

type BatchStatusKey = "all" | "in_date" | "expiring" | "expired" | "quarantined";

function getBatchStatusKey(
  batch: InventoryBatch,
  now: number,
): Exclude<BatchStatusKey, "all"> {
  if (!batch.isActive) return "quarantined";
  const remaining = Date.parse(batch.expiryDate) - now;
  if (remaining <= 0) return "expired";
  if (remaining <= 30 * 24 * 60 * 60 * 1000) return "expiring";
  return "in_date";
}

function batchStatusBadge(batch: InventoryBatch, now: number) {
  const key = getBatchStatusKey(batch, now);
  if (key === "quarantined") return <Badge tone="danger">Quarantined</Badge>;
  if (key === "expired") return <Badge tone="danger">Expired</Badge>;
  if (key === "expiring") return <Badge tone="warning">Expiring soon</Badge>;
  return <Badge tone="success">In date</Badge>;
}

function InventoryDialog({
  title,
  busy = false,
  onClose,
  children,
}: {
  title: string;
  busy?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useScrollLock(true);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="inventory-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 text-zinc-900 shadow-2xl backdrop:bg-black/55 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
    >
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <h2 id="inventory-dialog-title" className="text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          title="Close"
          disabled={busy}
          onClick={onClose}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function signedChange(change: number) {
  return change > 0 ? "+" + change : String(change);
}

const movementColumns: TableColumn<InventoryMovement>[] = [
  {
    key: "createdAt",
    header: "Date",
    render: (_, movement) => formatDate(movement.createdAt),
  },
  {
    key: "type",
    header: "Movement",
    render: (_, movement) => <span className="capitalize">{movement.type}</span>,
  },
  {
    key: "quantityDelta",
    header: "Stock change",
    render: (_, movement) => signedChange(movement.quantityDelta),
  },
  {
    key: "reservedQuantityDelta",
    header: "Reserved change",
    render: (_, movement) => signedChange(movement.reservedQuantityDelta),
  },
  {
    key: "reason",
    header: "Reason",
    render: (_, movement) => (
      <span className="block max-w-64 whitespace-normal break-words">
        {movement.reason}
      </span>
    ),
  },
];

function MovementHistory({ batch }: { batch: InventoryBatch }) {
  const history = useInfiniteQuery({
    queryKey: [...inventoryKey, "movements", batch._id],
    queryFn: ({ pageParam, signal }) =>
      inventoryApi.movements(batch._id, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextInventoryCursor,
  });
  const movements = history.data?.pages.flat() ?? [];

  return (
    <div className="space-y-3">
      {history.isError && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {history.error.message}
        </p>
      )}
      {history.isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-10 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900"
            />
          ))}
        </div>
      )}
      {history.data && (
        <DataTable
          columns={movementColumns}
          data={movements}
          emptyMessage="No movements recorded for this batch."
        />
      )}
      {history.isError && !history.data && (
        <Button variant="secondary" onClick={() => void history.refetch()}>
          Retry
        </Button>
      )}
      {history.hasNextPage && (
        <Button
          variant="secondary"
          disabled={history.isFetching}
          onClick={() => void history.fetchNextPage()}
        >
          {history.isFetchingNextPage ? "Loading..." : "Load more movements"}
        </Button>
      )}
    </div>
  );
}

export function InventoryWorkspace() {
  const { role, canAccess, isAuthenticated } = useAuth();
  const canReceive = canAccess("admin") || role === USER_ROLE.PHARMACIST;
  const client = useQueryClient();

  const [warehouseInput, setWarehouseInput] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<BatchStatusKey>("all");
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState("");

  const batches = useInfiniteQuery({
    queryKey: [...inventoryKey, "batches", warehouse],
    queryFn: ({ pageParam, signal }) =>
      inventoryApi.batches(warehouse, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: nextInventoryCursor,
    enabled: isAuthenticated,
  });

  function finishMutation(message: string) {
    setAction(null);
    setNotice(message);
    void client.invalidateQueries({ queryKey: inventoryKey });
  }

  const receipt = useMutation({
    mutationFn: inventoryApi.receive,
    onSuccess: (batch) => {
      if (warehouse && warehouse !== (batch.warehouseCode ?? "MAIN")) {
        setWarehouse("");
        setWarehouseInput("");
      }
      finishMutation("Batch " + batch.batchNumber + " received.");
    },
  });

  const quarantine = useMutation({
    mutationFn: ({ batch, reason }: { batch: InventoryBatch; reason: string }) =>
      inventoryApi.quarantine(batch._id, reason),
    onSuccess: (_result, { batch }) =>
      finishMutation("Batch " + batch.batchNumber + " quarantined."),
  });

  const rows = useMemo(
    () => batches.data?.pages.flat() ?? [],
    [batches.data],
  );

  // A single timestamp keeps status labels consistent across the current list.
  const [asOf, setAsOf] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setAsOf(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    let inDate = 0;
    let expiring = 0;
    let expired = 0;
    let quarantined = 0;
    let sellableUnits = 0;

    for (const batch of rows) {
      const status = getBatchStatusKey(batch, asOf);
      if (status === "in_date") {
        inDate += 1;
        sellableUnits +=
          batch.availableQuantity ?? batch.quantity - (batch.reservedQuantity ?? 0);
      } else if (status === "expiring") {
        expiring += 1;
        sellableUnits +=
          batch.availableQuantity ?? batch.quantity - (batch.reservedQuantity ?? 0);
      } else if (status === "expired") {
        expired += 1;
      } else {
        quarantined += 1;
      }
    }

    return {
      total: rows.length,
      inDate,
      expiring,
      expired,
      quarantined,
      sellableUnits,
      attention: expiring + expired + quarantined,
    };
  }, [rows, asOf]);

  const filteredRows = useMemo(() => {
    const needle = searchInput.trim().toLowerCase();
    return rows.filter((batch) => {
      if (statusFilter !== "all" && getBatchStatusKey(batch, asOf) !== statusFilter) {
        return false;
      }
      if (!needle) return true;
      return (
        batch.batchNumber.toLowerCase().includes(needle) ||
        (batch.productDetails?.name ?? "").toLowerCase().includes(needle) ||
        (batch.productDetails?.sku ?? "").toLowerCase().includes(needle) ||
        batch.product.toLowerCase().includes(needle)
      );
    });
  }, [rows, statusFilter, searchInput, asOf]);

  const columns: TableColumn<InventoryBatch>[] = [
    {
      key: "batchNumber",
      header: "Batch / Product",
      render: (_, batch) => (
        <div className="min-w-0">
          <p className="font-semibold">{batch.batchNumber}</p>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            {batch.productDetails
              ? `${batch.productDetails.name} · ${batch.productDetails.sku}`
              : batch.product}
          </p>
        </div>
      ),
    },
    {
      key: "warehouseCode",
      header: "Warehouse",
      render: (_, batch) => (
        <Badge tone="neutral">{batch.warehouseCode || "MAIN"}</Badge>
      ),
    },
    { key: "quantity", header: "On hand" },
    {
      key: "reservedQuantity",
      header: "Reserved",
      render: (_, batch) => batch.reservedQuantity ?? 0,
    },
    {
      key: "availableQuantity",
      header: "Sellable",
      render: (_, batch) =>
        batch.isActive && Date.parse(batch.expiryDate) > asOf
          ? batch.availableQuantity ?? batch.quantity - (batch.reservedQuantity ?? 0)
          : 0,
    },
    {
      key: "expiryDate",
      header: "Expiry date",
      render: (_, batch) => expiryFormatter.format(new Date(batch.expiryDate)),
    },
    {
      key: "isActive",
      header: "Status",
      render: (_, batch) => (
        <div className="space-y-1">
          {batchStatusBadge(batch, asOf)}
          {batch.quarantineReason && (
            <p className="max-w-52 whitespace-normal break-words text-xs text-zinc-500 dark:text-zinc-400">
              {batch.quarantineReason}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "_id",
      header: "Actions",
      render: (_, batch) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="View movements"
            aria-label={"Movements for " + batch.batchNumber}
            onClick={() => setAction({ type: "history", batch })}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
          >
            <History className="size-4" aria-hidden="true" />
          </button>
          {batch.isActive && (
            <button
              type="button"
              title="Quarantine batch"
              aria-label={"Quarantine batch " + batch.batchNumber}
              onClick={() => {
                quarantine.reset();
                setNotice("");
                setAction({ type: "quarantine", batch });
              }}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
            >
              <ShieldAlert className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      ),
    },
  ];

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWarehouse(warehouseInput.trim().toUpperCase());
  }

  function handleReset() {
    setSearchInput("");
    setWarehouseInput("");
    setWarehouse("");
    setStatusFilter("all");
  }

  return (
    <div className="min-w-0 space-y-5">
      {/* Header Row */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Inventory &amp; Batches</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage, track, and organize stock batches, expiry dates, and movements.
          </p>
        </div>
        {canReceive && (
          <Button
            type="button"
            className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500"
            onClick={() => {
              receipt.reset();
              setNotice("");
              setAction({ type: "receive" });
            }}
          >
            <span>Receive Stock</span>
            <Plus className="size-4" aria-hidden="true" />
          </Button>
        )}
      </header>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3-Column Tinted KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4 dark:border-blue-950 dark:bg-blue-950/25">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300">
            <Package className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Total Batches
            </p>
            <p className="mt-0.5 text-2xl font-bold">
              {batches.isLoading ? "—" : stats.total.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-950 dark:bg-emerald-950/25">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Sellable Units
            </p>
            <p className="mt-0.5 text-2xl font-bold">
              {batches.isLoading ? "—" : stats.sellableUnits.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-amber-100 bg-amber-50/60 p-4 dark:border-amber-950 dark:bg-amber-950/25">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Expiring / Quarantined
            </p>
            <p className="mt-0.5 text-2xl font-bold">
              {batches.isLoading ? "—" : stats.attention}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar + Tabs + Legend */}
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <form
          onSubmit={handleFilterSubmit}
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
        >
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              placeholder="Search by batch number, medicine name, or SKU..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <Input
                id="inventory-warehouse-filter"
                name="warehouse"
                placeholder="Warehouse code..."
                maxLength={64}
                value={warehouseInput}
                onChange={(e) => setWarehouseInput(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="h-10 gap-1.5 bg-blue-600 px-4 text-white hover:bg-blue-700 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span>Filter</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-10 gap-1.5 px-3"
              onClick={handleReset}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800/80">
          <FilterTabs
            label="Filter batches by status"
            value={statusFilter}
            onChange={setStatusFilter}
            tabs={[
              { id: "all", label: "All Batches", count: stats.total },
              { id: "in_date", label: "In Date", count: stats.inDate },
              { id: "expiring", label: "Expiring Soon", count: stats.expiring },
              { id: "expired", label: "Expired", count: stats.expired },
              { id: "quarantined", label: "Quarantined", count: stats.quarantined },
            ]}
          />

          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="font-medium">Action Icons:</span>
            <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <History className="size-3.5" aria-hidden="true" /> Movements
            </span>
            <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
              <ShieldAlert className="size-3.5" aria-hidden="true" /> Quarantine
            </span>
          </div>
        </div>
      </div>

      {/* Batches Table */}
      {batches.isLoading ? (
        <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-12 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : batches.isError ? (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900/60 dark:bg-red-950/40"
        >
          <p className="text-sm text-red-700 dark:text-red-300">
            {batches.error.message}
          </p>
          {!batches.data && (
            <Button variant="secondary" size="sm" onClick={() => void batches.refetch()}>
              Retry
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <DataTable
            columns={columns}
            data={filteredRows}
            emptyMessage={
              warehouse
                ? "No batches in this warehouse."
                : "No stock batches match your filters."
            }
          />
          {batches.hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="secondary"
                disabled={batches.isFetching}
                onClick={() => void batches.fetchNextPage()}
              >
                {batches.isFetchingNextPage ? "Loading..." : "Load more batches"}
              </Button>
            </div>
          )}
        </div>
      )}

      {action?.type === "receive" && canReceive && (
        <InventoryDialog
          title="Receive stock batch"
          busy={receipt.isPending}
          onClose={() => setAction(null)}
        >
          {receipt.isError && (
            <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-300">
              {receipt.error.message}
            </p>
          )}
          <StockReceiptForm
            pending={receipt.isPending}
            onSubmit={(data) => receipt.mutate(data)}
          />
        </InventoryDialog>
      )}

      {action?.type === "history" && (
        <InventoryDialog
          title={"Movements for " + action.batch.batchNumber}
          onClose={() => setAction(null)}
        >
          <MovementHistory batch={action.batch} />
        </InventoryDialog>
      )}

      {action?.type === "quarantine" && (
        <InventoryDialog
          title={"Quarantine batch " + action.batch.batchNumber}
          busy={quarantine.isPending}
          onClose={() => setAction(null)}
        >
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const reason = String(
                new FormData(event.currentTarget).get("reason") ?? "",
              ).trim();
              quarantine.mutate({ batch: action.batch, reason });
            }}
          >
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              This removes the batch from sellable stock.
            </p>
            {quarantine.isError && (
              <p role="alert" className="text-sm text-red-700 dark:text-red-300">
                {quarantine.error.message}
              </p>
            )}
            <Input
              id="inventory-quarantine-reason"
              name="reason"
              label="Reason (optional)"
              maxLength={500}
              disabled={quarantine.isPending}
            />
            <Button type="submit" variant="danger" disabled={quarantine.isPending}>
              {quarantine.isPending ? "Quarantining..." : "Confirm quarantine"}
            </Button>
          </form>
        </InventoryDialog>
      )}
    </div>
  );
}
