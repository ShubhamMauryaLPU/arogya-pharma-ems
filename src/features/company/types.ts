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
  _id?: string;
  type: string;
  number: string;
  issuingAuthority?: string | null;
  issuedOn?: string | null;
  expiresOn?: string | null;
}

export interface CompanyOfficeTimes {
  startTime: string;
  endTime: string;
}

export interface CompanyOfficeHours extends CompanyOfficeTimes {
  totalWorkingHours: number;
}

export interface Company {
  _id: string;
  legalName: string;
  displayName?: string | null;
  entityType?: string | null;
  description?: string | null;
  gstin?: string | null;
  cin?: string | null;
  pan?: string | null;
  tan?: string | null;
  incorporatedOn?: string | null;
  registeredAddress?: CompanyAddress | null;
  billingAddress?: CompanyAddress | null;
  officeHours?: CompanyOfficeHours | null;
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

export type CompanyUpdate = Partial<Omit<Company, "officeHours">> & {
  officeHours?: CompanyOfficeTimes | null;
};
