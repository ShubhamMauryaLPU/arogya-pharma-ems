import type { UserType } from "./auth.types";

export const ACTIONS = {
  VIEW: "view",
  EDIT: "edit",
  DELETE: "delete",
  CREATE: "create",
  UPDATE: "update",
  IMPORT: "import",
  EXPORT: "export",
  DOWNLOAD: "download",
  UPLOAD: "upload",
  VERSION: "version",
  VERSION_ROLLBACK: "version_rollback",
} as const;

export type ActionType = (typeof ACTIONS)[keyof typeof ACTIONS];

export interface ActionPermission {
  user?: string | null;
  menu: string;
  elementKey?: string | null;
  actions: ActionType[];
}

export interface Role {
  _id: string;
  name: string;
  label: string;
  description?: string;
  department?: string | null;
  loginEnabled: boolean;
  menus?: string[];
  permissions: ActionPermission[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  _id: string;
  name: string;
  label: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MenuTreeNode {
  _id: string;
  label: string;
  icon?: string;
  url?: string;
  position: "sidebar" | "topbar";
  visibility: "public" | "private";
  userType: UserType | null;
  parent: string | null;
  level: 0 | 1 | 2;
  sequence: number;
  children: MenuTreeNode[];
}

export interface CompanyAddress {
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  coordinates?: { lat: number; lng: number } | null;
}

export interface CompanyLicense {
  type: string;
  number: string;
  issuingAuthority?: string | null;
  issuedOn?: string | null;
  expiresOn?: string | null;
}

export interface Company {
  _id: string;
  legalName: string;
  displayName?: string | null;
  entityType?: string | null;
  description?: string | null;
  gstin?: string | null;
  cin?: string | null;
  incorporatedOn?: string | null;
  registeredAddress?: CompanyAddress | null;
  billingAddress?: CompanyAddress | null;
  email?: string | null;
  phone?: string | null;
  supportEmail?: string | null;
  supportPhone?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  licenses: CompanyLicense[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
