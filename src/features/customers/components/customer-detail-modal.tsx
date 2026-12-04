"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/features/customers/types";
import { useScrollLock } from "@/hooks/use-scroll-lock";

function formatDate(value?: string | null) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {value}
      </p>
    </div>
  );
}

export function CustomerDetailModal({
  customer,
  onClose,
}: {
  customer: Customer | null;
  onClose: () => void;
}) {
  useScrollLock(Boolean(customer));

  useEffect(() => {
    if (!customer) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [customer, onClose]);

  if (!customer) return null;

  const isActive = customer.isActive && customer.status !== "inactive";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-2 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="customer-detail-title" className="truncate text-lg font-semibold">
                {customer.name}
              </h2>
              <Badge tone={isActive ? "success" : "neutral"}>
                {isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {customer.username ?? customer._id}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            title="Close"
            onClick={onClose}
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <DetailItem label="Email" value={customer.email} />
          <DetailItem label="Phone" value={customer.phone || "—"} />
          <DetailItem
            label="Email Verification"
            value={customer.isEmailVerified ? "Verified" : "Unverified"}
          />
          <DetailItem
            label="Phone Verification"
            value={customer.isPhoneVerified ? "Verified" : "Unverified"}
          />
          <DetailItem label="Gender" value={customer.gender || "—"} />
          <DetailItem label="Date of Birth" value={formatDate(customer.dob)} />
          <DetailItem
            label="Role"
            value={
              typeof customer.role === "string"
                ? customer.role
                : customer.role?.label || customer.role?.name || "Customer"
            }
          />
          <DetailItem label="Last Login" value={formatDate(customer.lastLogin)} />
          <DetailItem label="Status" value={customer.status} />
          <DetailItem label="Alias Name" value={customer.aliasName || "—"} />
        </div>

        <div className="mt-5 flex justify-end border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
