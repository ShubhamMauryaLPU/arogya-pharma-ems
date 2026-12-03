import { WorkspaceLink } from "@/components/auth/workspace-link";
import { Card } from "@/components/ui/card";
import { RoleDirectory } from "@/features/roles/components/role-configuration";

export default function AdminRolesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Roles & Menus</h1>
          <p className="text-sm text-zinc-500">
            Manage employee roles, workspace prefixes, and assigned menus.
          </p>
        </div>
        <WorkspaceLink
          href="/roles/create"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
        >
          Create Role
        </WorkspaceLink>
      </div>
      <Card title="Configured Roles">
        <RoleDirectory />
      </Card>
    </div>
  );
}
