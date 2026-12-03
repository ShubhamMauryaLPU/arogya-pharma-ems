"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { StatsCard } from "@/components/charts/stats-card";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/features/auth/queries/use-auth";
import { AddEmployeeModal } from "@/features/employees/components/add-employee-modal";
import { EmployeeDetailModal } from "@/features/employees/components/employee-detail-modal";
import { useEmployees } from "@/features/employees/queries/use-employees";
import { employeeService } from "@/features/employees/services/employee.service";
import type { Employee } from "@/features/employees/types";

type StatusFilter = "all" | "active" | "inactive";

function isEmployeeActive(employee: Employee) {
  return employee.isActive && employee.status !== "inactive";
}

function getRoleLabel(role: Employee["role"]) {
  return typeof role === "string" ? role : role.label || role.name;
}

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "EM"
  );
}

export function EmployeeDirectory() {
  const client = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const query = useEmployees();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [pendingStatusId, setPendingStatusId] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "status" | "alert"; message: string } | null>(
    null,
  );

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, nextActive }: { id: string; nextActive: boolean }) =>
      employeeService.update(id, {
        isActive: nextActive,
        status: nextActive ? "active" : "inactive",
      }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["employees"] });
    },
  });

  const employees = useMemo(() => query.data?.employees ?? [], [query.data?.employees]);

  const stats = useMemo(() => {
    const activeCount = employees.filter(isEmployeeActive).length;
    const inactiveCount = employees.length - activeCount;
    const roleSet = new Set(employees.map((emp) => getRoleLabel(emp.role)));
    return { total: employees.length, activeCount, inactiveCount, roleCount: roleSet.size };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const term = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const active = isEmployeeActive(emp);
      if (statusFilter === "active" && !active) return false;
      if (statusFilter === "inactive" && active) return false;
      if (!term) return true;

      return (
        (emp.username ?? "").toLowerCase().includes(term) ||
        emp._id.toLowerCase().includes(term) ||
        emp.name.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term) ||
        getRoleLabel(emp.role).toLowerCase().includes(term) ||
        (emp.department ?? "").toLowerCase().includes(term)
      );
    });
  }, [employees, search, statusFilter]);

  async function handleToggleStatus(employee: Employee) {
    const nextActive = !isEmployeeActive(employee);
    if (!nextActive && employee._id === currentUser?.id) {
      setFeedback({
        tone: "alert",
        message: "You cannot deactivate your own account.",
      });
      return;
    }
    setPendingStatusId(employee._id);
    setFeedback(null);
    try {
      await toggleStatusMutation.mutateAsync({ id: employee._id, nextActive });
      setFeedback({
        tone: "status",
        message: `${employee.name} is now ${nextActive ? "active" : "inactive"}.`,
      });
    } catch (err) {
      setFeedback({
        tone: "alert",
        message: err instanceof Error ? err.message : "Unable to update employee status.",
      });
    } finally {
      setPendingStatusId(null);
    }
  }

  const columns: TableColumn<Employee>[] = [
    {
      key: "username",
      header: "Emp ID",
      render: (_, employee) => (
        <span
          title={employee._id}
          className="inline-block rounded-md bg-zinc-100 px-2 py-1 font-mono text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
        >
          {employee.username || employee._id.slice(-6).toUpperCase()}
        </span>
      ),
    },
    {
      key: "name",
      header: "Employee",
      render: (_, employee) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-600/15 text-xs font-semibold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
            {getInitials(employee.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
              {employee.name}
            </p>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{employee.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role & Dept",
      render: (_, employee) => (
        <div className="space-y-1">
          <Badge tone="neutral">{getRoleLabel(employee.role)}</Badge>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {[employee.designation, employee.department].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Contact & Location",
      render: (_, employee) => (
        <div className="text-xs">
          <p className="font-medium text-zinc-800 dark:text-zinc-200">{employee.phone || "—"}</p>
          <p className="text-zinc-500 dark:text-zinc-400">{employee.workLocation || "—"}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (_, employee) => {
        const active = isEmployeeActive(employee);
        const busy = pendingStatusId === employee._id;
        const isSelf = employee._id === currentUser?.id;
        const disabled = busy || (isSelf && active);

        return (
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={`Set ${employee.name} ${active ? "inactive" : "active"}`}
            title={isSelf && active ? "You cannot deactivate your own account" : undefined}
            disabled={disabled}
            onClick={() => handleToggleStatus(employee)}
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
            } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:opacity-90"}`}
          >
            <span
              className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                active ? "bg-emerald-600 dark:bg-emerald-500" : "bg-zinc-400 dark:bg-zinc-600"
              }`}
            >
              <span
                className={`inline-block size-3 transform rounded-full bg-white shadow-xs transition-transform ${
                  active ? "translate-x-3.5" : "translate-x-0.5"
                }`}
              />
            </span>
            <span>{busy ? "Updating..." : active ? "Active" : "Inactive"}</span>
          </button>
        );
      },
    },
    {
      key: "_id",
      header: "Actions",
      render: (_, employee) => (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setSelectedEmployee(employee)}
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
          <h1 className="text-2xl font-bold">Employees</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage team members, check employee IDs, toggle account status, and view full profiles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            {query.isFetching ? "Refreshing..." : "Refresh"}
          </Button>
          <Button type="button" size="sm" onClick={() => setAddOpen(true)}>
            + Add Employee
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total Employees"
          value={query.isPending ? "—" : stats.total}
          hint="Visible to your role"
          icon="Users"
        />
        <StatsCard
          label="Active"
          value={query.isPending ? "—" : stats.activeCount}
          hint="Enabled accounts"
          icon="UserCheck"
        />
        <StatsCard
          label="Inactive"
          value={query.isPending ? "—" : stats.inactiveCount}
          hint="Deactivated accounts"
          icon="UserX"
        />
        <StatsCard
          label="Roles"
          value={query.isPending ? "—" : stats.roleCount}
          hint="Distinct roles shown"
          icon="ShieldCheck"
        />
      </div>

      <Card
        title="Employee Directory"
        description="Use the status toggle to activate or deactivate an account, or open View Detail for full info."
        action={
          <FilterTabs
            label="Employee status filter"
            value={statusFilter}
            onChange={setStatusFilter}
            tabs={[
              { id: "all", label: "All", count: stats.total },
              { id: "active", label: "Active", count: stats.activeCount },
              { id: "inactive", label: "Inactive", count: stats.inactiveCount },
            ]}
          />
        }
      >
        <div className="space-y-4">
          <Input
            id="employee-directory-search"
            aria-label="Search employees"
            placeholder="Search by Emp ID, name, email, role, or department..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {feedback && (
            <p
              role={feedback.tone}
              className={
                feedback.tone === "alert"
                  ? "text-sm font-medium text-red-600 dark:text-red-400"
                  : "text-sm font-medium text-emerald-700 dark:text-emerald-400"
              }
            >
              {feedback.message}
            </p>
          )}

          {query.isPending ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
                />
              ))}
            </div>
          ) : query.isError ? (
            <div role="alert" className="space-y-3">
              <p className="text-sm text-red-600 dark:text-red-400">{query.error.message}</p>
              <Button variant="secondary" onClick={() => void query.refetch()}>
                Try again
              </Button>
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={filteredEmployees}
              emptyMessage="No employees match the current filter."
            />
          )}
        </div>
      </Card>

      <EmployeeDetailModal
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
      />

      <AddEmployeeModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={(employee) =>
          setFeedback({
            tone: "status",
            message: `Added ${employee.name}${employee.username ? ` (${employee.username})` : ""}.`,
          })
        }
      />
    </div>
  );
}
