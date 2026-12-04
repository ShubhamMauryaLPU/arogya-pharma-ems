"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useInfiniteProducts } from "@/features/products/queries/use-products";
import type { Product } from "@/features/products/types";
import { useDebounce } from "@/hooks/use-debounce";
import type { StockReceipt } from "./api";

export function StockReceiptForm({ pending, onSubmit }: {
  pending: boolean;
  onSubmit: (data: StockReceipt) => void;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebounce(search.trim(), 250);
  const products = useInfiniteProducts({ q: debouncedSearch, limit: 50 });

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [open]);

  function submitReceipt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;

    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? "").trim();
    const mrp = value("mrp");
    // A batch remains in date through the selected business day (India time).
    const expiryDate = new Date(value("expiryDate") + "T23:59:59.999+05:30").toISOString();
    onSubmit({
      product: selected._id,
      batchNumber: value("batchNumber"),
      warehouseCode: value("warehouseCode") || undefined,
      expiryDate,
      quantity: Number(value("quantity")),
      costPrice: Number(value("costPrice")),
      sellingPrice: Number(value("sellingPrice")),
      mrp: mrp ? Number(mrp) : undefined,
      supplierName: value("supplierName") || undefined,
      location: value("location") || undefined,
    });
  }

  const options = useMemo(
    () => products.data?.pages.flatMap((page) => page.data) ?? [],
    [products.data],
  );
  const totalMatching = products.data?.pages[0]?.pagination.total ?? 0;

  return (
    <form onSubmit={submitReceipt} className="space-y-4">
      <fieldset className="space-y-4" disabled={pending}>
        <div ref={containerRef} className="relative grid gap-1.5">
          <label htmlFor="inventory-product-combobox" className="text-sm font-medium">
            Product
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="inventory-product-combobox"
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-controls="inventory-product-listbox"
              aria-autocomplete="list"
              autoComplete="off"
              value={selected ? `${selected.name} (${selected.sku})` : search}
              placeholder="Search and select a product by name, brand, or category..."
              onFocus={() => setOpen(true)}
              onChange={(event) => {
                setSelected(null);
                setSearch(event.target.value);
                setOpen(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && open) {
                  event.preventDefault();
                  event.stopPropagation();
                  setOpen(false);
                }
              }}
              className="w-full rounded-md border border-zinc-300 bg-white py-2 pr-16 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
              {(selected || search) && (
                <button
                  type="button"
                  aria-label="Clear selected product"
                  onClick={() => {
                    setSelected(null);
                    setSearch("");
                    setOpen(true);
                  }}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                aria-label="Toggle product dropdown"
                onClick={() => setOpen((prev) => !prev)}
                className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <ChevronDown
                  className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {open && (
            <div
              id="inventory-product-listbox"
              role="listbox"
              onScroll={(event) => {
                const el = event.currentTarget;
                if (
                  el.scrollTop + el.clientHeight >= el.scrollHeight - 60 &&
                  products.hasNextPage &&
                  !products.isFetchingNextPage
                ) {
                  void products.fetchNextPage();
                }
              }}
              className="absolute top-full right-0 left-0 z-30 mt-1 max-h-60 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
            >
              {products.isPending ? (
                <p className="px-3 py-2 text-xs text-zinc-500">Searching products...</p>
              ) : products.isError ? (
                <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                  <span>Could not load products.</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => void products.refetch()}
                  >
                    Retry
                  </Button>
                </div>
              ) : options.length === 0 ? (
                <p className="px-3 py-2 text-xs text-zinc-500">No matching products.</p>
              ) : (
                <>
                  {options.map((item) => {
                    const isSelected = selected?._id === item._id;
                    return (
                      <button
                        key={item._id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setSelected(item);
                          setSearch("");
                          setOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                            : "text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{item.name}</p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {item.sku} · {item.brand}
                            {item.category ? ` · ${item.category}` : ""}
                          </p>
                        </div>
                        {isSelected && (
                          <Check className="size-4 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                  {products.hasNextPage && (
                    <div className="border-t border-zinc-100 px-3 py-2 text-center dark:border-zinc-800">
                      <button
                        type="button"
                        disabled={products.isFetchingNextPage}
                        onClick={() => void products.fetchNextPage()}
                        className="cursor-pointer text-xs font-medium text-blue-600 hover:underline disabled:opacity-50 dark:text-blue-400"
                      >
                        {products.isFetchingNextPage
                          ? "Loading more..."
                          : `Load more (${options.length} of ${totalMatching.toLocaleString()})`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {totalMatching > 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Showing {options.length.toLocaleString()} of {totalMatching.toLocaleString()} matching products.
            </p>
          )}
        </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="inventory-batch" name="batchNumber" label="Batch number" maxLength={80} required />
            <Input id="inventory-warehouse" name="warehouseCode" label="Warehouse code" defaultValue="MAIN" maxLength={64} />
            <Input id="inventory-expiry" name="expiryDate" label="Expiry date" type="date" max="9999-12-31" required />
            <Input id="inventory-quantity" name="quantity" label="Quantity (selling units)" type="number"
              min={0} max={1_000_000} step={1} required />
            <Input id="inventory-cost" name="costPrice" label="Cost price (INR)" type="number" min={0} step="0.01" required />
            <Input id="inventory-selling-price" name="sellingPrice" label="Selling price (INR)" type="number" min={0} step="0.01" required />
            <Input id="inventory-mrp" name="mrp" label="MRP (INR, optional)" type="number" min={0} step="0.01" />
            <Input id="inventory-supplier" name="supplierName" label="Supplier (optional)" maxLength={160} />
            <Input id="inventory-location" name="location" label="Storage location (optional)" maxLength={120} />
          </div>
          <Button type="submit" variant="accent" disabled={!selected || pending}>
            {pending ? "Receiving stock..." : "Receive stock"}
          </Button>
        </fieldset>
      </form>
  );
}
