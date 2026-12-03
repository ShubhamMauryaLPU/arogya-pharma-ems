"use client";

import { WorkspaceLink } from "@/components/auth/workspace-link";
import { useEmployees } from "@/features/employees/queries/use-employees";
import { Button } from "@/components/ui/button";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import type { Employee } from "@/features/employees/types";

const columns: TableColumn<Employee>[] = [
  { key: "name", header: "Name", render: (_, employee) => (
    <WorkspaceLink className="font-medium underline" href={`/employees/${encodeURIComponent(employee._id)}`}>
      {employee.name}
    </WorkspaceLink>
  ) },
  { key: "email", header: "Email" },
  { key: "role", header: "Role", render: (_, employee) =>
    typeof employee.role === "string" ? employee.role : employee.role.label },
  { key: "department", header: "Department" },
  { key: "status", header: "Status" },
];

export function EmployeeDirectory() {
  const query = useEmployees();
  if (query.isPending) return <p role="status" className="text-sm text-zinc-500">Loading employees...</p>;
  if (query.isError) return (
    <div role="alert" className="space-y-3">
      <p className="text-sm text-red-600">{query.error.message}</p>
      <Button variant="secondary" onClick={() => void query.refetch()}>Try again</Button>
    </div>
  );
  return <DataTable columns={columns} data={query.data.employees} emptyMessage="No employees have been added yet." />;
}
