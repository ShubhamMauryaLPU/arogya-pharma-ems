import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProgressBar, toPercent } from "@/components/ui/progress-bar";
import { DELIVERY_PULSE } from "../data";

export function DeliveryPulseCard() {
  const { completed, scheduled, change, metrics } = DELIVERY_PULSE;
  const percent = Math.round(toPercent(completed, scheduled));

  return (
    <Card
      title="Today's delivery pulse"
      description="Live progress across your delivery team"
      action={
        <div className="flex items-center gap-3">
          <Badge tone="neutral">In progress</Badge>
          <Link
            href="/admin/deliveries"
            className="text-xs font-medium text-emerald-700 underline underline-offset-2 dark:text-emerald-400"
          >
            Live map →
          </Link>
        </div>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-3xl font-bold">
            {completed} <span className="text-base font-normal text-zinc-500">/ {scheduled} orders</span>
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {percent}% of today&apos;s scheduled deliveries completed
          </p>
        </div>
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{change}</p>
      </div>
      <ProgressBar value={completed} max={scheduled} label="Deliveries completed today" className="mt-4" />
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
            <dt className="text-xs text-zinc-500 dark:text-zinc-400">{metric.label}</dt>
            <dd className="mt-1 text-lg font-bold">{metric.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
