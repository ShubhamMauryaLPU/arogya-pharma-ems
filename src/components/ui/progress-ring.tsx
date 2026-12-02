import type { ReactNode } from "react";
import { toPercent } from "./progress-bar";

export function ProgressRing({
  value,
  max,
  label,
  size = 56,
  children,
}: {
  value: number;
  max: number;
  label: string;
  size?: number;
  children?: ReactNode;
}) {
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - toPercent(value, max) / 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="relative inline-flex shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-zinc-200 dark:stroke-zinc-800" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-emerald-600 dark:stroke-emerald-300"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{children}</span>
    </div>
  );
}
