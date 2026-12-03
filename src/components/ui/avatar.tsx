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

export function isSafeAvatarSrc(src: string | null | undefined): src is string {
  if (!src) return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

/** Initials avatar with optional image; decorative, so pair it with visible text for the name. */
export function Avatar({
  name,
  src,
  tone = "neutral",
  className,
}: {
  name: string;
  src?: string | null;
  tone?: keyof typeof toneClasses;
  className?: string;
}) {
  const safeSrc = isSafeAvatarSrc(src) ? src.trim() : null;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-[10px] font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {safeSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={safeSrc} alt="" className="size-full object-cover" />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}
