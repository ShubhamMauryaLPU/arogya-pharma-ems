export const DOSAGE_FORMS = [
  "tablet",
  "capsule",
  "syrup",
  "injection",
  "ointment",
  "cream",
  "drops",
  "inhaler",
  "powder",
  "other",
] as const;

export type DosageForm = (typeof DOSAGE_FORMS)[number];

export interface Product {
  _id: string;
  productId?: string | null;
  name: string;
  genericName?: string | null;
  composition?: string | null;
  brand: string;
  marketer?: string | null;
  marketerDetails?: string | null;
  category: string;
  medicineType?: string | null;
  dosageForm: DosageForm;
  productForm?: string | null;
  strength?: string | null;
  packaging?: string | null;
  packageQty?: number | null;
  prescriptionRequired: boolean | null;
  price: number;
  mrp?: number | null;
  discountPrice?: number | null;
  sku: string;
  description?: string | null;
  introduction?: string | null;
  benefits?: string | null;
  usageInstructions?: string | null;
  safetyAdvice?: string | null;
  ifMiss?: string | null;
  factBox?: string | null;
  primaryUse?: string | null;
  storage?: string | null;
  sideEffects?: string[] | null;
  alcoholInteraction?: string | null;
  pregnancyInteraction?: string | null;
  lactationInteraction?: string | null;
  drivingInteraction?: string | null;
  kidneyInteraction?: string | null;
  liverInteraction?: string | null;
  countryOfOrigin?: string | null;
  qAndA?: string | null;
  howItWorks?: string | null;
  drugDrugInteraction?: string | null;
  images?: string[];
  isAvailable?: boolean;
}

export interface ProductWriteInput {
  productId?: string | null;
  name: string;
  genericName?: string | null;
  composition?: string | null;
  brand: string;
  marketer?: string | null;
  marketerDetails?: string | null;
  category: string;
  medicineType?: string | null;
  dosageForm: DosageForm;
  productForm?: string | null;
  strength?: string | null;
  packaging?: string | null;
  packageQty?: number | null;
  prescriptionRequired: boolean;
  price: number;
  mrp?: number | null;
  discountPrice?: number | null;
  sku: string;
  description?: string | null;
  introduction?: string | null;
  benefits?: string | null;
  usageInstructions?: string | null;
  safetyAdvice?: string | null;
  ifMiss?: string | null;
  factBox?: string | null;
  primaryUse?: string | null;
  storage?: string | null;
  sideEffects?: string[];
  alcoholInteraction?: string | null;
  pregnancyInteraction?: string | null;
  lactationInteraction?: string | null;
  drivingInteraction?: string | null;
  kidneyInteraction?: string | null;
  liverInteraction?: string | null;
  countryOfOrigin?: string | null;
  qAndA?: string | null;
  howItWorks?: string | null;
  drugDrugInteraction?: string | null;
  images?: string[];
  isAvailable?: boolean;
}

export interface ProductPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage?: boolean;
}

export interface ProductsListResponse {
  success: boolean;
  data: Product[];
  pagination: ProductPagination;
}

export interface ProductDetailResponse {
  success: boolean;
  data: Product;
}
