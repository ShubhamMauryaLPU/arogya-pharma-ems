import { Card } from "@/app/_components/ui/card";

export default function SuperAdminMenusPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Employee Navigation Menus</h1>
        <p className="text-sm text-zinc-500">
          Backed by /api/v1/menu/private and POST /api/v1/menu (userType: employee).
        </p>
      </div>
      <Card title="Sidebar & Topbar Menu Tree">
        <p className="text-sm text-zinc-500">
          Hierarchical menu builder (level 0, 1, 2) placeholder.
        </p>
      </Card>
    </div>
  );
}
