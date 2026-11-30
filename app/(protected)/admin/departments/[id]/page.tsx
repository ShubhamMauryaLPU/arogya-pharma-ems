import { Suspense } from "react";
import { Card } from "@/app/_components/ui/card";

async function DepartmentDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Card title={`Department #${id}`}>
      <p className="text-sm text-zinc-500">
        Department staff roster and role mapping placeholder.
      </p>
    </Card>
  );
}

export default function AdminDepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Department Details</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading department...</p>}>
        <DepartmentDetailContent params={params} />
      </Suspense>
    </div>
  );
}
