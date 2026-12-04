"use client";

import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import { CompanyEditForm } from "@/features/company/components/company-edit-form";
import { useCompany } from "@/features/company/queries/use-company";
import type { Company, CompanyAddress, CompanyLicense } from "@/features/company/types";
import { formatDate } from "@/lib/utils/format";

type LicenseRow = CompanyLicense & { _id: string };

function text(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

function safeHttpUrl(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function licenseTone(expiresOn?: string | null): "success" | "warning" | "danger" | "neutral" {
  if (!expiresOn) return "neutral";
  const expires = new Date(expiresOn).getTime();
  if (Number.isNaN(expires)) return "neutral";
  const days = (expires - Date.now()) / 86_400_000;
  if (days < 0) return "danger";
  if (days <= 30) return "warning";
  return "success";
}

function licenseLabel(expiresOn?: string | null) {
  const tone = licenseTone(expiresOn);
  if (tone === "danger") return "Expired";
  if (tone === "warning") return "Expiring soon";
  if (tone === "success") return "Valid";
  return "No expiry";
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium">{children}</dd>
    </div>
  );
}

function AddressDetails({ address }: { address?: CompanyAddress | null }) {
  if (!address) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">No address on file.</p>;
  }

  const locality = [address.city, address.state, address.postalCode].filter(Boolean).join(", ");
  const lines = [address.line1, address.line2, locality, address.country].filter(
    (line): line is string => Boolean(line?.trim()),
  );

  return (
    <address className="text-sm not-italic leading-6">
      {lines.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
      {address.coordinates && (
        <span className="mt-2 block text-xs text-zinc-500 dark:text-zinc-400">
          {address.coordinates.lat}, {address.coordinates.lng}
        </span>
      )}
    </address>
  );
}

const licenseColumns: TableColumn<LicenseRow>[] = [
  { key: "type", header: "Licence" },
  { key: "number", header: "Number" },
  {
    key: "issuingAuthority",
    header: "Authority",
    render: (value) => text(typeof value === "string" ? value : null),
  },
  {
    key: "issuedOn",
    header: "Issued",
    render: (value) => formatDate(typeof value === "string" ? value : null),
  },
  {
    key: "expiresOn",
    header: "Expires",
    render: (value) => {
      const expiresOn = typeof value === "string" ? value : null;
      return (
        <span className="inline-flex flex-wrap items-center gap-2">
          <span>{formatDate(expiresOn)}</span>
          <Badge tone={licenseTone(expiresOn)}>{licenseLabel(expiresOn)}</Badge>
        </span>
      );
    },
  },
];

function CompanyDetails({ company, onEdit }: { company: Company; onEdit: () => void }) {
  const website = safeHttpUrl(company.website);
  const logoUrl = safeHttpUrl(company.logoUrl);
  const { officeHours } = company;
  const workingMinutes = officeHours ? Math.round(officeHours.totalWorkingHours * 60) : 0;
  const licenses: LicenseRow[] = (company.licenses ?? []).map((license, index) => ({
    ...license,
    _id: license._id ?? `${license.type}-${license.number}-${index}`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={onEdit}>Edit</Button>
      </div>

      <Card
        title={company.displayName?.trim() || company.legalName}
        description={company.entityType?.trim() || "Company profile"}
        action={<Badge tone={company.isActive ? "success" : "danger"}>{company.isActive ? "Active" : "Inactive"}</Badge>}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {logoUrl && (
            // External company logos are stored as arbitrary HTTP URLs.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt=""
              className="size-16 rounded-lg border border-zinc-200 object-contain dark:border-zinc-800"
            />
          )}
          <dl className="grid flex-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Legal name">{text(company.legalName)}</Field>
            <Field label="Display name">{text(company.displayName)}</Field>
            <Field label="Incorporated">{formatDate(company.incorporatedOn)}</Field>
            <Field label="Updated">{formatDate(company.updatedAt)}</Field>
          </dl>
        </div>
        {company.description?.trim() && (
          <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{company.description}</p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Registration">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Field label="GSTIN">{text(company.gstin)}</Field>
            <Field label="CIN">{text(company.cin)}</Field>
            <Field label="PAN">{text(company.pan)}</Field>
            <Field label="TAN">{text(company.tan)}</Field>
          </dl>
        </Card>
        <Card title="Contact">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Field label="Email">{text(company.email)}</Field>
            <Field label="Phone">{text(company.phone)}</Field>
            <Field label="Support email">{text(company.supportEmail)}</Field>
            <Field label="Support phone">{text(company.supportPhone)}</Field>
            <Field label="Website">
              {website ? (
                <a className="underline" href={website} target="_blank" rel="noreferrer">
                  {website}
                </a>
              ) : (
                "—"
              )}
            </Field>
          </dl>
        </Card>
      </div>

      <Card title="Office Hours" description="India Standard Time (IST)">
        {officeHours ? (
          <dl className="grid gap-4 sm:grid-cols-3">
            <Field label="Opening time">{officeHours.startTime}</Field>
            <Field label="Closing time">{officeHours.endTime}</Field>
            <Field label="Total working hours">
              {Math.floor(workingMinutes / 60)}h {workingMinutes % 60}m
            </Field>
          </dl>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No office hours set.</p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Registered address">
          <AddressDetails address={company.registeredAddress} />
        </Card>
        <Card title="Billing address">
          <AddressDetails address={company.billingAddress} />
        </Card>
      </div>

      <Card title="Drug licences" description="Issued licences and their expiry status">
        <DataTable columns={licenseColumns} data={licenses} emptyMessage="No drug licences are on file." />
      </Card>
    </div>
  );
}

export function CompanyProfile() {
  const query = useCompany();
  const [isEditing, setIsEditing] = useState(false);

  if (query.isPending) {
    return (
      <div role="status" aria-label="Loading company" className="space-y-6">
        <div className="h-14 w-64 max-w-full animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800" />
        <div className="h-44 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-40 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" />
          <div className="h-40 animate-pulse rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950" />
        </div>
      </div>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-red-600">{query.error.message}</p>
        <Button variant="secondary" onClick={() => void query.refetch()}>Try again</Button>
      </div>
    );
  }

  if (!query.data) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
        No company profile has been registered yet.
      </div>
    );
  }

  if (isEditing) {
    return (
      <CompanyEditForm
        company={query.data}
        onCancel={() => setIsEditing(false)}
        onSaved={() => setIsEditing(false)}
      />
    );
  }

  return <CompanyDetails company={query.data} onEdit={() => setIsEditing(true)} />;
}
