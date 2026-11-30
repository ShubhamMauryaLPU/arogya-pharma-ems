import Link from "next/link";
import { Card } from "@/app/_components/ui/card";

export default function UnauthorizedPage() {
  return (
    <Card
      title="Access Denied (403)"
      description="Your current role does not have permission to open this portal section."
    >
      <Link
        href="/dashboard"
        className="inline-block rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
      >
        Go to My Portal
      </Link>
    </Card>
  );
}
