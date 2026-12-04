"use client";

import { useMemo, useState } from "react";
import { StatsCard } from "@/components/charts/stats-card";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Input } from "@/components/ui/input";
import { CustomerDetailModal } from "@/features/customers/components/customer-detail-modal";
import { useCustomers } from "@/features/customers/queries/use-customers";
import type { Customer } from "@/features/customers/types";

type StatusFilter = "all" | "active" | "inactive";

function isCustomerActive(customer: Customer) {
  return customer.isActive && customer.status !== "inactive";
}

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CU"
  );
}

function formatLastLogin(value?: string | null) {
  if (!value) return "Never";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

export function CustomerDirectory() {
  const query = useCustomers();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const customers = useMemo(() => query.data ?? [], [query.data]);

  const stats = useMemo(() => {
    const active = customers.filter(isCustomerActive).length;
    const emailVerified = customers.filter((c) => c.isEmailVerified).length;
    const phoneVerified = customers.filter((c) => c.isPhoneVerified).length;
    return {
      total: customers.length,
      active,
      inactive: customers.length - active,
      emailVerified,
      phoneVerified,
    };
  }, [customers]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const active = isCustomerActive(customer);
      if (statusFilter === "active" && !active) return false;
      if (statusFilter === "inactive" && active) return false;
      if (!needle) return true;
      return (
        customer.name.toLowerCase().includes(needle) ||
        customer.email.toLowerCase().includes(needle) ||
        (customer.username ?? "").toLowerCase().includes(needle) ||
        (customer.phone ?? "").toLowerCase().includes(needle)
      );
    });
  }, [customers, search, statusFilter]);

  const columns: TableColumn<Customer>[] = [
    {
      key: "name",
      header: "Customer",
      render: (_, customer) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-600/15 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            {getInitials(customer.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{customer.name}</p>
            <p className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {customer.username ?? "—"}
              {customer.aliasName ? ` · ${customer.aliasName}` : ""}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Contact",
      render: (_, customer) => (
        <div className="text-xs">
          <p className="font-medium text-zinc-800 dark:text-zinc-200">{customer.email}</p>
          <p className="text-zinc-500 dark:text-zinc-400">{customer.phone || "—"}</p>
        </div>
      ),
    },
    {
      key: "isEmailVerified",
      header: "Verification",
      render: (_, customer) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge tone={customer.isEmailVerified ? "success" : "neutral"}>
            Email {customer.isEmailVerified ? "✓" : "—"}
          </Badge>
          <Badge tone={customer.isPhoneVerified ? "success" : "neutral"}>
            Phone {customer.isPhoneVerified ? "✓" : "—"}
          </Badge>
        </div>
      ),
    },
    {
      key: "lastLogin",
      header: "Last Login",
      render: (_, customer) => (
        <span className="text-xs text-zinc-600 dark:text-zinc-400">
          {formatLastLogin(customer.lastLogin)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (_, customer) => {
        const active = isCustomerActive(customer);
        return (
          <Badge tone={active ? "success" : "neutral"}>
            {active ? "Active" : "Inactive"}
          </Badge>
        );
      },
    },
    {
      key: "_id",
      header: "Actions",
      render: (_, customer) => (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setSelectedCustomer(customer)}
        >
          View Detail
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            View registered customers, verification status, and account details.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
        >
          {query.isFetching ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total Customers"
          value={query.isPending ? "—" : stats.total}
          hint="Registered accounts"
          icon="Users"
        />
        <StatsCard
          label="Active"
          value={query.isPending ? "—" : stats.active}
          hint={`${stats.inactive} inactive`}
          icon="UserCheck"
        />
        <StatsCard
          label="Email Verified"
          value={query.isPending ? "—" : stats.emailVerified}
          hint="Confirmed email addresses"
          icon="Mail"
        />
        <StatsCard
          label="Phone Verified"
          value={query.isPending ? "—" : stats.phoneVerified}
          hint="Confirmed mobile numbers"
          icon="Phone"
        />
      </div>

      <Card title="Customer Directory" description="Search by name, email, phone, or customer ID">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <Input
              type="search"
              placeholder="Search customers..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <FilterTabs
            label="Filter customers by status"
            value={statusFilter}
            onChange={setStatusFilter}
            tabs={[
              { id: "all", label: "All", count: stats.total },
              { id: "active", label: "Active", count: stats.active },
              { id: "inactive", label: "Inactive", count: stats.inactive },
            ]}
          />
        </div>

        {query.isPending ? (
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900"
              />
            ))}
          </div>
        ) : query.isError ? (
          <div role="alert" className="space-y-3 py-4">
            <p className="text-sm text-red-600 dark:text-red-400">
              {query.error instanceof Error ? query.error.message : "Unable to load customers."}
            </p>
            <Button type="button" variant="secondary" size="sm" onClick={() => void query.refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyMessage="No customers match your search."
          />
        )}
      </Card>

      <CustomerDetailModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />
    </div>
  );
}
