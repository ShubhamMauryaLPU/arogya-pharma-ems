import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { ZONE_COVERAGE } from "../data";

export function ZoneCoverageCard() {
  return (
    <Card title="Zone coverage" description="Active courier allocation">
      <ul className="space-y-4">
        {ZONE_COVERAGE.map((zone) => (
          <li key={zone.name} className="flex items-center gap-3">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
              <MenuIcon name="MapPin" size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold">{zone.name}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{zone.active} / {zone.total} couriers</span>
              </div>
              <ProgressBar value={zone.active} max={zone.total} label={`${zone.name} courier coverage`} className="mt-2" />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
