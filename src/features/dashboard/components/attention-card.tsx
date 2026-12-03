import { WorkspaceLink } from "@/components/auth/workspace-link";
import { Card } from "@/components/ui/card";
import { MenuIcon } from "@/features/menus/components/menu-icon";
import { ATTENTION_ITEMS } from "../data";

export function AttentionCard() {
  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2">
          <MenuIcon name="TriangleAlert" size={16} />
          Needs attention
        </span>
      }
      description="Items to follow up on today"
    >
      <ul className="space-y-2">
        {ATTENTION_ITEMS.map((item) => (
          <li key={item.title}>
            <WorkspaceLink
              href={item.href}
              className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <span className="flex min-w-0 items-start gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-300" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">{item.description}</span>
                </span>
              </span>
              <span className="shrink-0 text-zinc-400"><MenuIcon name="ChevronRight" size={16} /></span>
            </WorkspaceLink>
          </li>
        ))}
      </ul>
    </Card>
  );
}
