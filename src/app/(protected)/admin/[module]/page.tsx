import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { adminModules, getAdminModule } from "@/features/admin/modules";

export function generateStaticParams() {
  return Object.keys(adminModules).map(module => ({ module }));
}

export default async function AdminModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const section = getAdminModule(module);
  if (!section) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{section.title}</h1>
        <p className="mt-2 text-sm text-zinc-500">{section.description}</p>
      </div>
      <Card title="Management tools coming soon">
        <p className="text-sm text-zinc-500">The management tools for this section are not connected yet.</p>
      </Card>
    </div>
  );
}
