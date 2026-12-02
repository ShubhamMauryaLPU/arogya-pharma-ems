"use client";

import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FilterTabs, type TabOption } from "@/components/ui/filter-tabs";
import { DataTable, type TableColumn } from "@/components/tables/data-table";
import { downloadCsv } from "@/lib/utils/csv";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { ROSTER, ROSTER_TAB_COUNTS, type RosterEntry, type RosterStatus } from "../data";

type RosterFilter = "all" | "on_delivery" | "available";

const TABS: readonly TabOption<RosterFilter>[] = [
  { id: "all", label: "All staff", count: ROSTER_TAB_COUNTS.all },
  { id: "on_delivery", label: "On delivery", count: ROSTER_TAB_COUNTS.on_delivery },
  { id: "available", label: "Available", count: ROSTER_TAB_COUNTS.available },
];

const FILTER_STATUS: Record<Exclude<RosterFilter, "all">, RosterStatus> = {
  on_delivery: "on_route",
  available: "available",
};

const STATUS_LABEL: Record<RosterStatus, string> = {
  on_route: "On route",
  available: "Available",
  on_break: "On break",
};

const STATUS_TONE: Record<RosterStatus, "success" | "neutral" | "warning"> = {
  on_route: "success",
  available: "neutral",
  on_break: "warning",
};

const COLUMNS: TableColumn<RosterEntry>[] = [
  {
    key: "name",
    header: "Employee",
    render: (_, row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{row.name}</p>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{row.role}</p>
        </div>
      </div>
    ),
  },
  { key: "status", header: "Status", render: (_, row) => <Badge tone={STATUS_TONE[row.status]}>{STATUS_LABEL[row.status]}</Badge> },
  { key: "zone", header: "Assigned zone" },
  { key: "deliveries", header: "Deliveries", render: (value) => <span className="font-bold">{String(value)}</span> },
  { key: "shift", header: "Shift", render: (value) => <span className="text-zinc-500 dark:text-zinc-400">{String(value)}</span> },
];

export function EmployeeRosterCard() {
  const [filter, setFilter] = useState<RosterFilter>("all");

  const rows = useMemo(
    () => (filter === "all" ? ROSTER : ROSTER.filter((entry) => entry.status === FILTER_STATUS[filter])),
    [filter],
  );

  function handleExport() {
    downloadCsv(
      "employee-roster.csv",
      ["Employee", "Role", "Status", "Zone", "Deliveries", "Shift"],
      rows.map((row) => [row.name, row.role, STATUS_LABEL[row.status], row.zone, row.deliveries, row.shift]),
    );
  }

  return (
    <Card
      title="Employee roster"
      description="Monitor team availability and daily assignments"
      action={
        <Button type="button" variant="secondary" size="sm" className="gap-1.5" onClick={handleExport}>
          <MenuIcon name="Download" size={14} />
          Export
        </Button>
      }
    >
      <div className="mb-4">
        <FilterTabs tabs={TABS} value={filter} onChange={setFilter} label="Filter roster" />
      </div>
      <DataTable columns={COLUMNS} data={rows} emptyMessage="No employees match this filter." />
    </Card>
  );
}
