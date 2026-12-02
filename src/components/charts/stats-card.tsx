import { MenuIcon } from "@/features/menus/components/menu-icon";

export function StatsCard({
  label,
  value,
  hint,
  trend,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  /** Positive highlight shown before the hint, e.g. "+5". */
  trend?: string;
  /** Icon name from the shared MenuIcon record. */
  icon?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="min-w-0">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
        <p className="mt-2 text-3xl font-bold">{value}</p>
        {(trend || hint) && (
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {trend && <span className="font-medium text-emerald-700 dark:text-emerald-300">{trend} </span>}
            {hint}
          </p>
        )}
      </div>
      {icon && (
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <MenuIcon name={icon} />
        </span>
      )}
    </div>
  );
}
