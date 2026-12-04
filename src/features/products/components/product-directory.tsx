"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type FormEvent } from "react";
import { Check, Eye, FileText, Package, Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/modals/confirm-modal";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import {
  useDeleteProduct,
  useProducts,
} from "@/features/products/queries/use-products";
import {
  DOSAGE_FORMS,
  type DosageForm,
  type Product,
} from "@/features/products/types";

const ProductDetailModal = dynamic(
  () =>
    import("@/features/products/components/product-detail-modal").then(
      (mod) => mod.ProductDetailModal,
    ),
  { ssr: false },
);

const ProductFormModal = dynamic(
  () =>
    import("@/features/products/components/product-form-modal").then(
      (mod) => mod.ProductFormModal,
    ),
  { ssr: false },
);

const PAGE_LIMIT_OPTIONS = [20, 50, 100] as const;

type RxFilter = "all" | "rx" | "otc" | "unclassified";

function formatPrice(value?: number | null) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return `₹${value.toFixed(2)}`;
}

export function ProductDirectory() {
  const { canAccess } = useAuth();
  const isAdmin = canAccess("admin");

  const [draftSearch, setDraftSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [rxFilter, setRxFilter] = useState<RxFilter>("all");
  const [formFilter, setFormFilter] = useState<DosageForm | "all">("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<number>(50);

  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [formState, setFormState] = useState<{
    mode: "create" | "edit";
    product?: Product | null;
  } | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; message: string } | null>(
    null,
  );

  const query = useProducts({
    page,
    limit,
    q: appliedSearch,
  });
  const deleteMutation = useDeleteProduct();

  const products = useMemo(() => query.data?.data ?? [], [query.data]);
  const pagination = query.data?.pagination;

  const counts = useMemo(() => {
    const rx = products.filter((p) => p.prescriptionRequired === true).length;
    const otc = products.filter((p) => p.prescriptionRequired === false).length;
    const unclassified = products.filter((p) => p.prescriptionRequired === null).length;
    return {
      total: pagination?.total ?? products.length,
      pageItems: products.length,
      rx,
      otc,
      unclassified,
    };
  }, [products, pagination]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (rxFilter === "rx" && product.prescriptionRequired !== true) return false;
      if (rxFilter === "otc" && product.prescriptionRequired !== false) return false;
      if (rxFilter === "unclassified" && product.prescriptionRequired !== null) return false;
      if (formFilter !== "all" && product.dosageForm !== formFilter) return false;
      return true;
    });
  }, [products, rxFilter, formFilter]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(draftSearch.trim());
    setPage(1);
  };

  const handleReset = () => {
    setDraftSearch("");
    setAppliedSearch("");
    setRxFilter("all");
    setFormFilter("all");
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    const target = deletingProduct;
    setDeletingProduct(null);
    try {
      await deleteMutation.mutateAsync(target._id);
      setFeedback({ tone: "success", message: `Deleted "${target.name}".` });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: error instanceof Error ? error.message : "Unable to delete product.",
      });
    }
  };

  const columns: TableColumn<Product>[] = [
    {
      key: "name",
      header: "Medicine / Product",
      render: (_, product) => (
        <div className="min-w-0">
          <p className="truncate font-semibold">{product.name}</p>
          <p className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {product.sku}
            {product.packaging ? ` · ${product.packaging}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "brand",
      header: "Brand & Category",
      render: (_, product) => (
        <div className="text-xs">
          <p className="font-medium text-zinc-800 dark:text-zinc-200">{product.brand}</p>
          <p className="text-zinc-500 dark:text-zinc-400">{product.category}</p>
        </div>
      ),
    },
    {
      key: "dosageForm",
      header: "Form",
      render: (_, product) => (
        <span className="text-xs capitalize text-zinc-700 dark:text-zinc-300">
          {product.dosageForm}
          {product.strength ? ` · ${product.strength}` : ""}
        </span>
      ),
    },
    {
      key: "prescriptionRequired",
      header: "Type",
      render: (_, product) => {
        if (product.prescriptionRequired === true) return <Badge tone="warning">Rx</Badge>;
        if (product.prescriptionRequired === false) return <Badge tone="success">OTC</Badge>;
        return <Badge tone="neutral">Unclassified</Badge>;
      },
    },
    {
      key: "price",
      header: "Price",
      render: (_, product) => (
        <div className="text-xs">
          <p className="font-semibold">{formatPrice(product.price)}</p>
          {product.mrp && product.mrp > product.price && (
            <p className="text-zinc-400 line-through">{formatPrice(product.mrp)}</p>
          )}
        </div>
      ),
    },
    {
      key: "_id",
      header: "Actions",
      render: (_, product) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="View product"
            aria-label={`View ${product.name}`}
            onClick={() => setViewingProduct(product)}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50"
          >
            <Eye className="size-4" aria-hidden="true" />
          </button>
          {isAdmin && (
            <>
              <button
                type="button"
                title="Edit product"
                aria-label={`Edit ${product.name}`}
                onClick={() => setFormState({ mode: "edit", product })}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
              >
                <Pencil className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                title="Delete product"
                aria-label={`Delete ${product.name}`}
                onClick={() => setDeletingProduct(product)}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Medicines &amp; Products</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage, track, and organize your medicine and product catalogue.
          </p>
        </div>
        {isAdmin && (
          <Button
            type="button"
            className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500"
            onClick={() => setFormState({ mode: "create", product: null })}
          >
            <span>Add Product</span>
            <Plus className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm ${
            feedback.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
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
              Total Products
            </p>
            <p className="mt-0.5 text-2xl font-bold">
              {query.isPending ? "—" : counts.total.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-950 dark:bg-emerald-950/25">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300">
            <Check className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              OTC (Page)
            </p>
            <p className="mt-0.5 text-2xl font-bold">
              {query.isPending ? "—" : counts.otc}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-amber-100 bg-amber-50/60 p-4 dark:border-amber-950 dark:bg-amber-950/25">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300">
            <FileText className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Rx Required (Page)
            </p>
            <p className="mt-0.5 text-2xl font-bold">
              {query.isPending ? "—" : counts.rx}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar + Tabs + Legend */}
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-950">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
        >
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              placeholder="Search by medicine name, brand, or category..."
              value={draftSearch}
              onChange={(e) => setDraftSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by prescription type"
              value={rxFilter}
              onChange={(e) => setRxFilter(e.target.value as RxFilter)}
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="all">All Types</option>
              <option value="rx">Rx Required</option>
              <option value="otc">OTC</option>
              <option value="unclassified">Unclassified</option>
            </select>

            <select
              aria-label="Filter by dosage form"
              value={formFilter}
              onChange={(e) => setFormFilter(e.target.value as DosageForm | "all")}
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium capitalize text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="all">All Forms</option>
              {DOSAGE_FORMS.map((form) => (
                <option key={form} value={form}>
                  {form}
                </option>
              ))}
            </select>

            <select
              aria-label="Rows per page"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="h-10 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {PAGE_LIMIT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} rows
                </option>
              ))}
            </select>

            <Button
              type="submit"
              size="sm"
              className="h-10 gap-1.5 bg-blue-600 px-4 text-white hover:bg-blue-700 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span>Search</span>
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
            label="Filter products by classification"
            value={rxFilter}
            onChange={setRxFilter}
            tabs={[
              { id: "all", label: "All Products", count: counts.pageItems },
              { id: "rx", label: "Rx Required", count: counts.rx },
              { id: "otc", label: "OTC", count: counts.otc },
              { id: "unclassified", label: "Unclassified", count: counts.unclassified },
            ]}
          />

          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <span className="font-medium">Action Icons:</span>
            <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <Eye className="size-3.5" aria-hidden="true" /> View
            </span>
            {isAdmin && (
              <>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Pencil className="size-3.5" aria-hidden="true" /> Edit
                </span>
                <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                  <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Product Table */}
      {query.isPending ? (
        <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-12 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900"
            />
          ))}
        </div>
      ) : query.isError ? (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900/60 dark:bg-red-950/40"
        >
          <p className="text-sm text-red-700 dark:text-red-300">
            {query.error instanceof Error ? query.error.message : "Unable to load products."}
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <DataTable
            columns={columns}
            data={filteredProducts}
            emptyMessage="No medicines or products match your filters."
          />

          {pagination && pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                Showing {filteredProducts.length} of {pagination.total.toLocaleString()} products
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={pagination.hasPreviousPage === false || page <= 1 || query.isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span>
                  Page {pagination.page.toLocaleString()} of{" "}
                  {pagination.totalPages.toLocaleString()}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasNextPage || query.isFetching}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <ProductDetailModal
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
      />

      {formState && (
        <ProductFormModal
          mode={formState.mode}
          product={formState.product}
          onClose={() => setFormState(null)}
          onSaved={(message) => setFeedback({ tone: "success", message })}
        />
      )}

      <ConfirmModal
        open={Boolean(deletingProduct)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deletingProduct?.name ?? ""}"? This action cannot be undone.`}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
