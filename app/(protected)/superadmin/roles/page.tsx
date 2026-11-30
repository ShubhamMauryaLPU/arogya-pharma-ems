import Link from "next/link";
import { Card } from "@/app/_components/ui/card";

export default function SuperAdminRolesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Roles & Action Permissions</h1>
          <p className="text-sm text-zinc-500">
            Matches newBackend Role & Action models (view, create, edit, update, delete, export).
          </p>
        </div>
        <Link
          href="/superadmin/roles/create"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Create Role
        </Link>
      </div>
      <Card title="Configured Roles">
        <p className="text-sm text-zinc-500">
          Role list and permission matrix placeholder.
        </p>
      </Card>
    </div>
  );
}
