import Link from "next/link";
import { Card } from "@/app/_components/ui/card";

export default function AdminEmployeesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Employees</h1>
          <p className="text-sm text-zinc-500">
            Backed by GET /api/v1/emp (Admin & Super Admin access).
          </p>
        </div>
        <Link
          href="/admin/employees/add"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Add Employee
        </Link>
      </div>
      <Card title="Employee Directory">
        <p className="text-sm text-zinc-500">
          Employee table powered by employeeService.list() and DataTable goes here.
        </p>
      </Card>
    </div>
  );
}
