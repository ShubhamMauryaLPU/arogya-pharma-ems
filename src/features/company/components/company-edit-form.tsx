"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUpdateCompany } from "@/features/company/queries/use-company";
import type { Company, CompanyAddress, CompanyLicense, CompanyOfficeTimes, CompanyUpdate } from "@/features/company/types";

interface AddressDraft {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  lat: string;
  lng: string;
}

interface LicenseDraft {
  type: string;
  number: string;
  issuingAuthority: string;
  issuedOn: string;
  expiresOn: string;
}

interface CompanyDraft {
  legalName: string;
  displayName: string;
  entityType: string;
  description: string;
  incorporatedOn: string;
  logoUrl: string;
  isActive: boolean;
  gstin: string;
  cin: string;
  pan: string;
  tan: string;
  email: string;
  phone: string;
  supportEmail: string;
  supportPhone: string;
  website: string;
  registeredAddress: AddressDraft;
  billingAddress: AddressDraft;
  officeHours: CompanyOfficeTimes & { edited: boolean };
  licenses: LicenseDraft[];
}

function toDateInput(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function toAddressDraft(address?: CompanyAddress | null): AddressDraft {
  return {
    line1: address?.line1 ?? "",
    line2: address?.line2 ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    postalCode: address?.postalCode ?? "",
    country: address?.country ?? "India",
    lat: address?.coordinates ? String(address.coordinates.lat) : "",
    lng: address?.coordinates ? String(address.coordinates.lng) : "",
  };
}

function toLicenseDraft(license: CompanyLicense): LicenseDraft {
  return {
    type: license.type ?? "",
    number: license.number ?? "",
    issuingAuthority: license.issuingAuthority ?? "",
    issuedOn: toDateInput(license.issuedOn),
    expiresOn: toDateInput(license.expiresOn),
  };
}

function toDraft(company: Company): CompanyDraft {
  return {
    legalName: company.legalName ?? "",
    displayName: company.displayName ?? "",
    entityType: company.entityType ?? "",
    description: company.description ?? "",
    incorporatedOn: toDateInput(company.incorporatedOn),
    logoUrl: company.logoUrl ?? "",
    isActive: company.isActive,
    gstin: company.gstin ?? "",
    cin: company.cin ?? "",
    pan: company.pan ?? "",
    tan: company.tan ?? "",
    email: company.email ?? "",
    phone: company.phone ?? "",
    supportEmail: company.supportEmail ?? "",
    supportPhone: company.supportPhone ?? "",
    website: company.website ?? "",
    registeredAddress: toAddressDraft(company.registeredAddress),
    billingAddress: toAddressDraft(company.billingAddress),
    officeHours: {
      startTime: company.officeHours?.startTime ?? "",
      endTime: company.officeHours?.endTime ?? "",
      edited: false,
    },
    licenses: (company.licenses ?? []).map(toLicenseDraft),
  };
}

function nullableText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function serializeAddress(draft: AddressDraft): CompanyAddress | null {
  const hasFields = [draft.line1, draft.line2, draft.city, draft.state, draft.postalCode, draft.lat, draft.lng].some(
    (v) => v.trim() !== "",
  );
  if (!hasFields) return null;

  const lat = draft.lat.trim();
  const lng = draft.lng.trim();
  const coordinates =
    lat !== "" && lng !== "" && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng))
      ? { lat: Number(lat), lng: Number(lng) }
      : null;

  return {
    line1: draft.line1.trim(),
    line2: nullableText(draft.line2),
    city: draft.city.trim(),
    state: draft.state.trim(),
    postalCode: draft.postalCode.trim(),
    country: draft.country.trim() || "India",
    coordinates,
  };
}

function serializePayload(draft: CompanyDraft): CompanyUpdate {
  const { startTime, endTime, edited } = draft.officeHours;
  return {
    legalName: draft.legalName.trim(),
    displayName: nullableText(draft.displayName),
    entityType: nullableText(draft.entityType),
    description: nullableText(draft.description),
    incorporatedOn: nullableText(draft.incorporatedOn),
    logoUrl: nullableText(draft.logoUrl),
    isActive: draft.isActive,
    gstin: nullableText(draft.gstin),
    cin: nullableText(draft.cin),
    pan: nullableText(draft.pan),
    tan: nullableText(draft.tan),
    email: nullableText(draft.email),
    phone: nullableText(draft.phone),
    supportEmail: nullableText(draft.supportEmail),
    supportPhone: nullableText(draft.supportPhone),
    website: nullableText(draft.website),
    registeredAddress: serializeAddress(draft.registeredAddress),
    billingAddress: serializeAddress(draft.billingAddress),
    ...(edited ? { officeHours: startTime || endTime ? { startTime, endTime } : null } : {}),
    licenses: draft.licenses.map((license) => ({
      type: license.type.trim(),
      number: license.number.trim(),
      issuingAuthority: nullableText(license.issuingAuthority),
      issuedOn: nullableText(license.issuedOn),
      expiresOn: nullableText(license.expiresOn),
    })),
  };
}

function AddressFields({
  prefix,
  value,
  onChange,
}: {
  prefix: string;
  value: AddressDraft;
  onChange: (next: AddressDraft) => void;
}) {
  const update = (field: keyof AddressDraft, nextValue: string) => onChange({ ...value, [field]: nextValue });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input
          id={`${prefix}-line1`}
          label="Address line 1"
          value={value.line1}
          onChange={(e) => update("line1", e.target.value)}
        />
      </div>
      <div className="sm:col-span-2">
        <Input
          id={`${prefix}-line2`}
          label="Address line 2"
          value={value.line2}
          onChange={(e) => update("line2", e.target.value)}
        />
      </div>
      <Input id={`${prefix}-city`} label="City" value={value.city} onChange={(e) => update("city", e.target.value)} />
      <Input
        id={`${prefix}-state`}
        label="State"
        value={value.state}
        onChange={(e) => update("state", e.target.value)}
      />
      <Input
        id={`${prefix}-postalCode`}
        label="Postal code"
        value={value.postalCode}
        onChange={(e) => update("postalCode", e.target.value)}
      />
      <Input
        id={`${prefix}-country`}
        label="Country"
        value={value.country}
        onChange={(e) => update("country", e.target.value)}
      />
      <Input
        id={`${prefix}-lat`}
        label="Latitude"
        type="number"
        step="any"
        value={value.lat}
        onChange={(e) => update("lat", e.target.value)}
      />
      <Input
        id={`${prefix}-lng`}
        label="Longitude"
        type="number"
        step="any"
        value={value.lng}
        onChange={(e) => update("lng", e.target.value)}
      />
    </div>
  );
}

export function CompanyEditForm({
  company,
  onCancel,
  onSaved,
}: {
  company: Company;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<CompanyDraft>(() => toDraft(company));
  const updateCompany = useUpdateCompany();

  const updateField = <K extends keyof CompanyDraft>(field: K, value: CompanyDraft[K]) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const updateOfficeTime = (field: keyof CompanyOfficeTimes, value: string) => {
    setDraft((prev) => ({ ...prev, officeHours: { ...prev.officeHours, [field]: value, edited: true } }));
  };

  const updateLicense = (index: number, field: keyof LicenseDraft, value: string) => {
    setDraft((prev) => ({
      ...prev,
      licenses: prev.licenses.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    }));
  };

  const addLicense = () => {
    setDraft((prev) => ({
      ...prev,
      licenses: [...prev.licenses, { type: "", number: "", issuingAuthority: "", issuedOn: "", expiresOn: "" }],
    }));
  };

  const removeLicense = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      licenses: prev.licenses.filter((_, idx) => idx !== index),
    }));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await updateCompany.mutateAsync(serializePayload(draft));
      onSaved();
    } catch {
      // Error state is rendered via updateCompany.error.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={updateCompany.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateCompany.isPending}>
          {updateCompany.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {updateCompany.isError && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {updateCompany.error.message}
        </div>
      )}

      <Card title="Company Profile" description="Core company identity and status">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="legalName"
            label="Legal name"
            required
            value={draft.legalName}
            onChange={(e) => updateField("legalName", e.target.value)}
          />
          <Input
            id="displayName"
            label="Display name"
            value={draft.displayName}
            onChange={(e) => updateField("displayName", e.target.value)}
          />
          <Input
            id="entityType"
            label="Entity type"
            value={draft.entityType}
            onChange={(e) => updateField("entityType", e.target.value)}
          />
          <Input
            id="incorporatedOn"
            label="Incorporated on"
            type="date"
            value={draft.incorporatedOn}
            onChange={(e) => updateField("incorporatedOn", e.target.value)}
          />
          <Input
            id="logoUrl"
            label="Logo URL"
            type="url"
            value={draft.logoUrl}
            onChange={(e) => updateField("logoUrl", e.target.value)}
          />
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) => updateField("isActive", e.target.checked)}
                className="size-4 rounded border-zinc-300 dark:border-zinc-700"
              />
              Active company profile
            </label>
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="description" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              value={draft.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>
        </div>
      </Card>

      <Card title="Office Hours" description="Times are in IST. Leave both blank to clear the schedule.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="officeStartTime"
            label="Opening time"
            type="time"
            required={Boolean(draft.officeHours.endTime)}
            value={draft.officeHours.startTime}
            onChange={(e) => updateOfficeTime("startTime", e.target.value)}
          />
          <Input
            id="officeEndTime"
            label="Closing time"
            type="time"
            required={Boolean(draft.officeHours.startTime)}
            value={draft.officeHours.endTime}
            onChange={(e) => updateOfficeTime("endTime", e.target.value)}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Registration">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="gstin" label="GSTIN" value={draft.gstin} onChange={(e) => updateField("gstin", e.target.value)} />
            <Input id="cin" label="CIN" value={draft.cin} onChange={(e) => updateField("cin", e.target.value)} />
            <Input id="pan" label="PAN" value={draft.pan} onChange={(e) => updateField("pan", e.target.value)} />
            <Input id="tan" label="TAN" value={draft.tan} onChange={(e) => updateField("tan", e.target.value)} />
          </div>
        </Card>

        <Card title="Contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="email"
              label="Email"
              type="email"
              value={draft.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
            <Input id="phone" label="Phone" value={draft.phone} onChange={(e) => updateField("phone", e.target.value)} />
            <Input
              id="supportEmail"
              label="Support email"
              type="email"
              value={draft.supportEmail}
              onChange={(e) => updateField("supportEmail", e.target.value)}
            />
            <Input
              id="supportPhone"
              label="Support phone"
              value={draft.supportPhone}
              onChange={(e) => updateField("supportPhone", e.target.value)}
            />
            <div className="sm:col-span-2">
              <Input
                id="website"
                label="Website"
                type="url"
                value={draft.website}
                onChange={(e) => updateField("website", e.target.value)}
              />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Registered address">
          <AddressFields
            prefix="registered"
            value={draft.registeredAddress}
            onChange={(next) => updateField("registeredAddress", next)}
          />
        </Card>
        <Card title="Billing address">
          <AddressFields
            prefix="billing"
            value={draft.billingAddress}
            onChange={(next) => updateField("billingAddress", next)}
          />
        </Card>
      </div>

      <Card
        title="Drug licences"
        description="Issued licences and their expiry status"
        action={
          <Button type="button" variant="secondary" size="sm" onClick={addLicense}>
            Add Licence
          </Button>
        }
      >
        {draft.licenses.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No drug licences added. Click &ldquo;Add Licence&rdquo; to add one.
          </p>
        ) : (
          <div className="space-y-4">
            {draft.licenses.map((license, index) => (
              <div
                key={index}
                className="grid gap-3 rounded-md border border-zinc-200 p-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-zinc-800"
              >
                <Input
                  id={`license-type-${index}`}
                  label="Licence"
                  required
                  value={license.type}
                  onChange={(e) => updateLicense(index, "type", e.target.value)}
                />
                <Input
                  id={`license-number-${index}`}
                  label="Number"
                  required
                  value={license.number}
                  onChange={(e) => updateLicense(index, "number", e.target.value)}
                />
                <Input
                  id={`license-authority-${index}`}
                  label="Authority"
                  value={license.issuingAuthority}
                  onChange={(e) => updateLicense(index, "issuingAuthority", e.target.value)}
                />
                <Input
                  id={`license-issued-${index}`}
                  label="Issued"
                  type="date"
                  value={license.issuedOn}
                  onChange={(e) => updateLicense(index, "issuedOn", e.target.value)}
                />
                <div className="flex flex-col gap-1.5">
                  <Input
                    id={`license-expires-${index}`}
                    label="Expires"
                    type="date"
                    value={license.expiresOn}
                    onChange={(e) => updateLicense(index, "expiresOn", e.target.value)}
                  />
                  <div className="flex justify-end pt-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeLicense(index)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </form>
  );
}
