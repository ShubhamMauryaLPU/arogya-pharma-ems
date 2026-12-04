"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateProduct,
  useProductDetail,
  useUpdateProduct,
} from "@/features/products/queries/use-products";
import {
  DOSAGE_FORMS,
  type DosageForm,
  type Product,
  type ProductWriteInput,
} from "@/features/products/types";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { ApiError } from "@/lib/api/client";

interface ProductFormModalProps {
  mode: "create" | "edit";
  product?: Product | null;
  onClose: () => void;
  onSaved?: (message: string) => void;
}

function nullableText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

const MAX_PRODUCT_IMAGES = 20;

function fileToBase64Image(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Invalid image "${file.name}".`));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error(`Unsupported image "${file.name}".`));
      img.onload = () => {
        const maxSide = 800;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function ProductFormBody({
  mode,
  initialProduct,
  onClose,
  onSaved,
}: {
  mode: "create" | "edit";
  initialProduct?: Product | null;
  onClose: () => void;
  onSaved?: (message: string) => void;
}) {
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const [productId, setProductId] = useState(() => initialProduct?.productId ?? "");
  const [name, setName] = useState(() => initialProduct?.name ?? "");
  const [genericName, setGenericName] = useState(() => initialProduct?.genericName ?? "");
  const [composition, setComposition] = useState(() => initialProduct?.composition ?? "");
  const [brand, setBrand] = useState(() => initialProduct?.brand ?? "");
  const [marketer, setMarketer] = useState(() => initialProduct?.marketer ?? "");
  const [marketerDetails, setMarketerDetails] = useState(
    () => initialProduct?.marketerDetails ?? "",
  );
  const [category, setCategory] = useState(() => initialProduct?.category ?? "General");
  const [medicineType, setMedicineType] = useState(() => initialProduct?.medicineType ?? "");
  const [dosageForm, setDosageForm] = useState<DosageForm>(
    () => initialProduct?.dosageForm ?? "tablet",
  );
  const [productForm, setProductForm] = useState(() => initialProduct?.productForm ?? "");
  const [strength, setStrength] = useState(() => initialProduct?.strength ?? "");
  const [packaging, setPackaging] = useState(() => initialProduct?.packaging ?? "");
  const [packageQty, setPackageQty] = useState(() =>
    initialProduct?.packageQty !== null && initialProduct?.packageQty !== undefined
      ? String(initialProduct.packageQty)
      : "",
  );
  const [sku, setSku] = useState(() => initialProduct?.sku ?? "");
  const [price, setPrice] = useState(() =>
    initialProduct?.price !== undefined ? String(initialProduct.price) : "",
  );
  const [mrp, setMrp] = useState(() =>
    initialProduct?.mrp !== null && initialProduct?.mrp !== undefined
      ? String(initialProduct.mrp)
      : "",
  );
  const [discountPrice, setDiscountPrice] = useState(() =>
    initialProduct?.discountPrice !== null && initialProduct?.discountPrice !== undefined
      ? String(initialProduct.discountPrice)
      : "",
  );
  const [prescriptionRequired, setPrescriptionRequired] = useState<boolean>(
    () => initialProduct?.prescriptionRequired ?? false,
  );
  const [isAvailable, setIsAvailable] = useState<boolean>(
    () => initialProduct?.isAvailable ?? true,
  );

  const [primaryUse, setPrimaryUse] = useState(() => initialProduct?.primaryUse ?? "");
  const [countryOfOrigin, setCountryOfOrigin] = useState(
    () => initialProduct?.countryOfOrigin ?? "",
  );
  const [storage, setStorage] = useState(() => initialProduct?.storage ?? "");
  const [description, setDescription] = useState(() => initialProduct?.description ?? "");
  const [introduction, setIntroduction] = useState(() => initialProduct?.introduction ?? "");
  const [benefits, setBenefits] = useState(() => initialProduct?.benefits ?? "");
  const [usageInstructions, setUsageInstructions] = useState(
    () => initialProduct?.usageInstructions ?? "",
  );
  const [safetyAdvice, setSafetyAdvice] = useState(() => initialProduct?.safetyAdvice ?? "");
  const [ifMiss, setIfMiss] = useState(() => initialProduct?.ifMiss ?? "");
  const [howItWorks, setHowItWorks] = useState(() => initialProduct?.howItWorks ?? "");
  const [factBox, setFactBox] = useState(() => initialProduct?.factBox ?? "");
  const [qAndA, setQAndA] = useState(() => initialProduct?.qAndA ?? "");
  const [sideEffectsText, setSideEffectsText] = useState(
    () => initialProduct?.sideEffects?.join("\n") ?? "",
  );

  const [alcoholInteraction, setAlcoholInteraction] = useState(
    () => initialProduct?.alcoholInteraction ?? "",
  );
  const [pregnancyInteraction, setPregnancyInteraction] = useState(
    () => initialProduct?.pregnancyInteraction ?? "",
  );
  const [lactationInteraction, setLactationInteraction] = useState(
    () => initialProduct?.lactationInteraction ?? "",
  );
  const [drivingInteraction, setDrivingInteraction] = useState(
    () => initialProduct?.drivingInteraction ?? "",
  );
  const [kidneyInteraction, setKidneyInteraction] = useState(
    () => initialProduct?.kidneyInteraction ?? "",
  );
  const [liverInteraction, setLiverInteraction] = useState(
    () => initialProduct?.liverInteraction ?? "",
  );
  const [drugDrugInteraction, setDrugDrugInteraction] = useState(
    () => initialProduct?.drugDrugInteraction ?? "",
  );
  const [images, setImages] = useState<string[]>(
    () => initialProduct?.images ?? [],
  );
  const [processingImages, setProcessingImages] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isPending]);

  const handleImageFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    const remaining = MAX_PRODUCT_IMAGES - images.length;
    if (remaining <= 0) {
      setError(`You can attach up to ${MAX_PRODUCT_IMAGES} images.`);
      return;
    }

    setError(null);
    setProcessingImages(true);
    try {
      const converted = await Promise.all(
        files.slice(0, remaining).map(fileToBase64Image),
      );
      setImages((prev) => [...prev, ...converted]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to process image.");
    } finally {
      setProcessingImages(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Enter a valid selling price greater than 0.");
      return;
    }

    const sideEffects = sideEffectsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProductWriteInput = {
      productId: nullableText(productId),
      name: name.trim(),
      genericName: nullableText(genericName),
      composition: nullableText(composition),
      brand: brand.trim(),
      marketer: nullableText(marketer),
      marketerDetails: nullableText(marketerDetails),
      category: category.trim(),
      medicineType: nullableText(medicineType),
      dosageForm,
      productForm: nullableText(productForm),
      strength: nullableText(strength),
      packaging: nullableText(packaging),
      packageQty: packageQty.trim() ? Number(packageQty) : null,
      prescriptionRequired,
      price: parsedPrice,
      mrp: mrp.trim() ? Number(mrp) : null,
      discountPrice: discountPrice.trim() ? Number(discountPrice) : null,
      sku: sku.trim(),
      isAvailable,
      primaryUse: nullableText(primaryUse),
      countryOfOrigin: nullableText(countryOfOrigin),
      storage: nullableText(storage),
      description: nullableText(description),
      introduction: nullableText(introduction),
      benefits: nullableText(benefits),
      usageInstructions: nullableText(usageInstructions),
      safetyAdvice: nullableText(safetyAdvice),
      ifMiss: nullableText(ifMiss),
      howItWorks: nullableText(howItWorks),
      factBox: nullableText(factBox),
      qAndA: nullableText(qAndA),
      sideEffects,
      alcoholInteraction: nullableText(alcoholInteraction),
      pregnancyInteraction: nullableText(pregnancyInteraction),
      lactationInteraction: nullableText(lactationInteraction),
      drivingInteraction: nullableText(drivingInteraction),
      kidneyInteraction: nullableText(kidneyInteraction),
      liverInteraction: nullableText(liverInteraction),
      drugDrugInteraction: nullableText(drugDrugInteraction),
      images,
    };

    try {
      if (mode === "edit" && initialProduct?._id) {
        await updateMutation.mutateAsync({ id: initialProduct._id, data: payload });
        onSaved?.(`Updated "${payload.name}".`);
      } else {
        await createMutation.mutateAsync(payload);
        onSaved?.(`Created "${payload.name}".`);
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save product.");
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onClick={(event) => event.stopPropagation()}
      className="max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div>
          <h2 id="product-form-title" className="text-lg font-semibold">
            {mode === "edit" ? "Edit Medicine / Product" : "Add Medicine / Product"}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Fields marked with * are required.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          title="Close"
          onClick={onClose}
          disabled={isPending}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 space-y-6">
        {/* Identity & Classification */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Identity &amp; Classification
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Product Name *</label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Augmentin 625 Duo Tablet"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">SKU *</label>
              <Input
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. IMD-1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Catalogue Product ID</label>
              <Input
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="Optional external ID"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Generic Name</label>
              <Input
                value={genericName}
                onChange={(e) => setGenericName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Composition</label>
              <Input
                value={composition}
                onChange={(e) => setComposition(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Brand / Manufacturer *</label>
              <Input
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Marketer</label>
              <Input
                value={marketer}
                onChange={(e) => setMarketer(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Category *</label>
              <Input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Medicine Type</label>
              <Input
                value={medicineType}
                onChange={(e) => setMedicineType(e.target.value)}
                placeholder="e.g. Allopathy"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Dosage Form *</label>
              <select
                value={dosageForm}
                onChange={(e) => setDosageForm(e.target.value as DosageForm)}
                className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm capitalize text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {DOSAGE_FORMS.map((form) => (
                  <option key={form} value={form}>
                    {form}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Product Form</label>
              <Input
                value={productForm}
                onChange={(e) => setProductForm(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Strength</label>
              <Input
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="e.g. 625 mg"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Packaging</label>
              <Input
                value={packaging}
                onChange={(e) => setPackaging(e.target.value)}
                placeholder="e.g. strip of 10 tablets"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Package Qty</label>
              <Input
                type="number"
                min="1"
                value={packageQty}
                onChange={(e) => setPackageQty(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Country of Origin</label>
              <Input
                value={countryOfOrigin}
                onChange={(e) => setCountryOfOrigin(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Primary Use</label>
              <Input
                value={primaryUse}
                onChange={(e) => setPrimaryUse(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Storage</label>
              <Input
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-medium">Marketer Details</label>
              <Input
                value={marketerDetails}
                onChange={(e) => setMarketerDetails(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Pricing & Classification */}
        <section className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Pricing &amp; Availability
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Selling Price (₹) *</label>
              <Input
                required
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">MRP (₹)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Discount Price (₹)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={prescriptionRequired}
                onChange={(e) => setPrescriptionRequired(e.target.checked)}
                className="size-4 rounded border-zinc-300"
              />
              <span>Prescription Required (Rx)</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="size-4 rounded border-zinc-300"
              />
              <span>Available for sale</span>
            </label>
          </div>
        </section>

        {/* Clinical & Usage Information */}
        <section className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Clinical &amp; Usage Information
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Description", value: description, setter: setDescription },
              { label: "Introduction", value: introduction, setter: setIntroduction },
              { label: "Benefits", value: benefits, setter: setBenefits },
              { label: "Usage Instructions", value: usageInstructions, setter: setUsageInstructions },
              { label: "Safety Advice", value: safetyAdvice, setter: setSafetyAdvice },
              { label: "Missed Dose (If Miss)", value: ifMiss, setter: setIfMiss },
              { label: "How It Works", value: howItWorks, setter: setHowItWorks },
              { label: "Fact Box", value: factBox, setter: setFactBox },
              { label: "Q & A", value: qAndA, setter: setQAndA },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-xs font-medium">{field.label}</label>
                <textarea
                  rows={2}
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            ))}
            <div>
              <label className="mb-1 block text-xs font-medium">
                Side Effects (one per line or comma-separated)
              </label>
              <textarea
                rows={2}
                value={sideEffectsText}
                onChange={(e) => setSideEffectsText(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        </section>

        {/* Interactions */}
        <section className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Interactions
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Alcohol Interaction", value: alcoholInteraction, setter: setAlcoholInteraction },
              { label: "Pregnancy Interaction", value: pregnancyInteraction, setter: setPregnancyInteraction },
              { label: "Lactation Interaction", value: lactationInteraction, setter: setLactationInteraction },
              { label: "Driving Interaction", value: drivingInteraction, setter: setDrivingInteraction },
              { label: "Kidney Interaction", value: kidneyInteraction, setter: setKidneyInteraction },
              { label: "Liver Interaction", value: liverInteraction, setter: setLiverInteraction },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-xs font-medium">{field.label}</label>
                <textarea
                  rows={2}
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Drug-Drug Interaction</label>
              <textarea
                rows={2}
                value={drugDrugInteraction}
                onChange={(e) => setDrugDrugInteraction(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        </section>

        {/* Images */}
        <section className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Product Images ({images.length}/{MAX_PRODUCT_IMAGES})
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Upload JPEG, PNG, or WebP images (stored as compressed base64).
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800">
              <Upload className="size-3.5" aria-hidden="true" />
              <span>{processingImages ? "Processing..." : "Upload Images"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={processingImages || images.length >= MAX_PRODUCT_IMAGES}
                onChange={handleImageFiles}
                className="sr-only"
              />
            </label>
          </div>

          {images.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {images.map((src, idx) => (
                <div
                  key={`${src.slice(0, 32)}-${idx}`}
                  className="relative overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Product preview ${idx + 1}`}
                    className="size-20 object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove image ${idx + 1}`}
                    onClick={() =>
                      setImages((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                    }
                    className="absolute top-1 right-1 inline-flex size-5 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white shadow-xs hover:bg-red-700"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-zinc-200 pt-4 sm:flex-row sm:justify-end dark:border-zinc-800">
        <Button
          type="button"
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={onClose}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
          {isPending
            ? "Saving..."
            : mode === "edit"
              ? "Save Changes"
              : "Create Product"}
        </Button>
      </div>
    </form>
  );
}

export function ProductFormModal({
  mode,
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  useScrollLock(true);
  const detailQuery = useProductDetail(mode === "edit" ? (product?._id ?? null) : null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-2 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={onClose}
    >
      {mode === "edit" && detailQuery.isPending ? (
        <div
          onClick={(event) => event.stopPropagation()}
          className="w-full max-w-4xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
        >
          <p className="text-sm text-zinc-500">Loading product fields...</p>
        </div>
      ) : (
        <ProductFormBody
          key={detailQuery.data?._id ?? product?._id ?? "new"}
          mode={mode}
          initialProduct={detailQuery.data ?? product}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
