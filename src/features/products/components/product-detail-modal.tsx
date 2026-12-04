"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useProductDetail } from "@/features/products/queries/use-products";
import type { Product } from "@/features/products/types";
import { useScrollLock } from "@/hooks/use-scroll-lock";

function formatPrice(value?: number | null) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `₹${value.toFixed(2)}`;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-0.5 break-words text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {value}
      </p>
    </div>
  );
}

function TextBlock({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-800 dark:text-zinc-200">
        {value?.trim() ? value : "—"}
      </p>
    </div>
  );
}

export function ProductDetailModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  useScrollLock(Boolean(product));
  const detailQuery = useProductDetail(product?._id ?? null);
  const full = detailQuery.data ?? product;

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!full) return null;

  const rxTone =
    full.prescriptionRequired === true
      ? "warning"
      : full.prescriptionRequired === false
        ? "success"
        : "neutral";
  const rxLabel =
    full.prescriptionRequired === true
      ? "Rx Required"
      : full.prescriptionRequired === false
        ? "OTC"
        : "Unclassified";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-2 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="product-detail-title" className="truncate text-lg font-semibold">
                {full.name}
              </h2>
              <Badge tone={rxTone}>{rxLabel}</Badge>
              {detailQuery.isFetching && (
                <span className="text-xs text-zinc-400">Loading full details...</span>
              )}
            </div>
            <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              ID: {full._id} · SKU: {full.sku}
              {full.productId ? ` · Product ID: ${full.productId}` : ""}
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

        <div className="mt-5 space-y-6">
          {/* Core Identity & Classification */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Identity &amp; Classification
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem label="Name" value={full.name} />
              <DetailItem label="Generic Name" value={full.genericName || "—"} />
              <DetailItem label="Composition" value={full.composition || "—"} />
              <DetailItem label="Brand" value={full.brand || "—"} />
              <DetailItem label="Marketer" value={full.marketer || "—"} />
              <DetailItem label="Category" value={full.category || "—"} />
              <DetailItem label="Medicine Type" value={full.medicineType || "—"} />
              <DetailItem label="Dosage Form" value={full.dosageForm || "—"} />
              <DetailItem label="Product Form" value={full.productForm || "—"} />
              <DetailItem label="Strength" value={full.strength || "—"} />
              <DetailItem label="Packaging" value={full.packaging || "—"} />
              <DetailItem
                label="Package Qty"
                value={full.packageQty != null ? String(full.packageQty) : "—"}
              />
              <DetailItem label="Country of Origin" value={full.countryOfOrigin || "—"} />
              <DetailItem label="Primary Use" value={full.primaryUse || "—"} />
              <DetailItem label="Storage" value={full.storage || "—"} />
            </div>
            {full.marketerDetails && (
              <TextBlock label="Marketer Details" value={full.marketerDetails} />
            )}
          </section>

          {/* Pricing */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Pricing &amp; Availability
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <DetailItem label="Selling Price" value={formatPrice(full.price)} />
              <DetailItem label="MRP" value={formatPrice(full.mrp)} />
              <DetailItem label="Discount Price" value={formatPrice(full.discountPrice)} />
              <DetailItem
                label="Available"
                value={
                  full.isAvailable === undefined
                    ? "—"
                    : full.isAvailable
                      ? "Yes"
                      : "No"
                }
              />
            </div>
          </section>

          {/* Clinical & Usage Information */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Clinical &amp; Usage Information
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextBlock label="Description" value={full.description} />
              <TextBlock label="Introduction" value={full.introduction} />
              <TextBlock label="Benefits" value={full.benefits} />
              <TextBlock label="Usage Instructions" value={full.usageInstructions} />
              <TextBlock label="Safety Advice" value={full.safetyAdvice} />
              <TextBlock label="Missed Dose (If Miss)" value={full.ifMiss} />
              <TextBlock label="How It Works" value={full.howItWorks} />
              <TextBlock label="Fact Box" value={full.factBox} />
              <TextBlock label="Q & A" value={full.qAndA} />
              <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Side Effects
                </p>
                {full.sideEffects?.length ? (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {full.sideEffects.map((effect, idx) => (
                      <Badge key={`${effect}-${idx}`} tone="neutral">
                        {effect}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">—</p>
                )}
              </div>
            </div>
          </section>

          {/* Interactions */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Interactions
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextBlock label="Alcohol Interaction" value={full.alcoholInteraction} />
              <TextBlock label="Pregnancy Interaction" value={full.pregnancyInteraction} />
              <TextBlock label="Lactation Interaction" value={full.lactationInteraction} />
              <TextBlock label="Driving Interaction" value={full.drivingInteraction} />
              <TextBlock label="Kidney Interaction" value={full.kidneyInteraction} />
              <TextBlock label="Liver Interaction" value={full.liverInteraction} />
              <div className="sm:col-span-2">
                <TextBlock label="Drug-Drug Interaction" value={full.drugDrugInteraction} />
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Images ({full.images?.length ?? 0})
            </h3>
            {full.images?.length ? (
              <div className="flex flex-wrap gap-3">
                {full.images.map((url, idx) => (
                  <a
                    key={`${url}-${idx}`}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`${full.name} ${idx + 1}`}
                      className="size-20 object-cover"
                    />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">No images attached.</p>
            )}
          </section>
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
