import { WorkspaceLink } from "@/components/auth/workspace-link";
import { Card } from "@/components/ui/card";

export default function AdminDepartmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Departments</h1>
          <p className="text-sm text-zinc-500">
            Matches newBackend Department model (name, label, isActive).
          </p>
        </div>
        <WorkspaceLink
          href="/departments/add"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Add Department
        </WorkspaceLink>
      </div>
      <Card title="Department List">
        <p className="text-sm text-zinc-500">Departments directory placeholder.</p>
      </Card>
    </div>
  );
}
