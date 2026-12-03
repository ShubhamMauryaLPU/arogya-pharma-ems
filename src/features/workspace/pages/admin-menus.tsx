import { Card } from "@/components/ui/card";
import { PrivateMenuNavigation } from "@/features/menus/components/private-menu-navigation";

export default function AdminMenusPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Navigation Menus</h1>
        <p className="mt-2 text-sm text-zinc-500">The navigation assigned to your admin workspace.</p>
      </div>
      <Card title="Sidebar menus" description="Expand a group to explore its pages." className="max-w-2xl">
        <PrivateMenuNavigation />
      </Card>
    </div>
  );
}
