"use client";

import { useCountUp } from "./useCountUp";

interface StatCardProps {
  label: string;
  value: number;
  /** Formats the (animating) numeric value for display. */
  format?: (v: number) => string;
  caption?: string;
  icon?: React.ReactNode;
  /** Tint the value — defaults to ink. */
  tone?: "ink" | "accent" | "ok" | "warn" | "risk";
  /** Small trend chip, e.g. "+23% YoY". */
  delta?: { label: string; direction: "up" | "down" };
  animate?: boolean;
}

const TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  ink: "text-ink-900",
  accent: "text-accent",
  ok: "text-ok",
  warn: "text-warn",
  risk: "text-risk",
};

export function StatCard({
  label,
  value,
  format = (v) => Math.round(v).toLocaleString(),
  caption,
  icon,
  tone = "ink",
  delta,
  animate = true,
}: StatCardProps) {
  const animated = useCountUp(animate ? value : value);
  const shown = animate ? animated : value;

  return (
    <div className="card group p-5 transition-shadow duration-200 hover:shadow-cardhover">
      <div className="flex items-start justify-between">
        <p className="label-meta">{label}</p>
        {icon && (
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-softer text-accent">
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-end gap-2.5">
        <span className={`nums text-[2rem] font-bold leading-none tracking-tight ${TONE[tone]}`}>
          {format(shown)}
        </span>
        {delta && (
          <span
            className={`mb-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold ${
              delta.direction === "up"
                ? "bg-ok-soft text-ok"
                : "bg-risk-soft text-risk"
            }`}
          >
            {delta.direction === "up" ? "▲" : "▼"} {delta.label}
          </span>
        )}
      </div>
      {caption && <p className="mt-2 text-sm text-ink-500">{caption}</p>}
    </div>
  );
}
