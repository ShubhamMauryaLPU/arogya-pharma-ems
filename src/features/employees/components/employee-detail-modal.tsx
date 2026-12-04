"use client";

import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Employee } from "@/features/employees/types";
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

function getRoleLabel(role: Employee["role"]) {
  return typeof role === "string" ? role : role.label || role.name;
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

export function EmployeeDetailModal({
  employee,
  onClose,
}: {
  employee: Employee | null;
  onClose: () => void;
}) {
  useScrollLock(Boolean(employee));

  useEffect(() => {
    if (!employee) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [employee, onClose]);

  if (!employee) return null;

  const active = employee.isActive && employee.status !== "inactive";
  const empId = employee.username || employee._id;
  const initials = employee.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-detail-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5 dark:border-zinc-800">
          <div className="flex items-center gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-600 text-base font-semibold text-white dark:bg-teal-500">
              {initials || "EM"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="employee-detail-title" className="text-lg font-semibold">
                  {employee.name}
                </h2>
                <Badge tone={active ? "success" : "warning"}>
                  {active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Emp ID: {empId}
              </p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>

        <div className="grid gap-3 p-6 sm:grid-cols-2">
          <DetailItem label="Role" value={getRoleLabel(employee.role)} />
          <DetailItem label="Designation" value={employee.designation || "—"} />
          <DetailItem label="Department" value={employee.department || "—"} />
          <DetailItem label="Work Email" value={employee.email} />
          <DetailItem label="Phone" value={employee.phone || "—"} />
          <DetailItem label="Work Location" value={employee.workLocation || "—"} />
          <DetailItem
            label="Employment Type"
            value={employee.employmentType ? employee.employmentType.replace("_", " ") : "—"}
          />
          <DetailItem label="Date of Joining" value={formatDate(employee.doj)} />
          <DetailItem label="Auth Preference" value={employee.authPreference.toUpperCase()} />
          <DetailItem label="Last Login" value={formatDate(employee.lastLogin)} />
          <DetailItem label="System ID" value={employee._id} />
          <DetailItem label="Joined Record" value={formatDate(employee.createdAt)} />
        </div>
      </div>
    </div>
  );
}
