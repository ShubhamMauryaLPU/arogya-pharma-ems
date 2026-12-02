import { cn } from "@/lib/utils/format";

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const toneClasses = {
  neutral: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  accent: "bg-emerald-700 text-white dark:bg-emerald-300 dark:text-emerald-950",
} as const;

/** Initials avatar; decorative, so pair it with visible text for the name. */
export function Avatar({
  name,
  tone = "neutral",
  className,
}: {
  name: string;
  tone?: keyof typeof toneClasses;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
