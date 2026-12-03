import { WorkspaceLink } from "@/components/auth/workspace-link";
import { Card } from "@/components/ui/card";
import { EmployeeDirectory } from "@/features/employees/components/employee-directory";

export default function AdminEmployeesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Employees</h1>
          <p className="text-sm text-zinc-500">
            View and manage your organization&apos;s employees.
          </p>
        </div>
        <WorkspaceLink
          href="/employees/add"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Add Employee
        </WorkspaceLink>
      </div>
      <Card title="Employee Directory">
        <EmployeeDirectory />
      </Card>
    </div>
  );
}
