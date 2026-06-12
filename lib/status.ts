import type { Status } from "./types";

export const STATUS_META: Record<
  Status,
  { label: string; dot: string; text: string; bg: string; chart: string }
> = {
  "on-track": {
    label: "On track",
    dot: "bg-ok",
    text: "text-ok",
    bg: "bg-ok-soft",
    chart: "#15803D",
  },
  "falling-behind": {
    label: "Falling behind",
    dot: "bg-warn",
    text: "text-warn",
    bg: "bg-warn-soft",
    chart: "#B45309",
  },
  "at-risk": {
    label: "At risk",
    dot: "bg-risk",
    text: "text-risk",
    bg: "bg-risk-soft",
    chart: "#B91C1C",
  },
};

/** Maps a 0–100 score to a status colour for inline emphasis. */
export function scoreTone(score: number): "ok" | "warn" | "risk" {
  if (score >= 70) return "ok";
  if (score >= 55) return "warn";
  return "risk";
}

export const TONE_TEXT: Record<"ok" | "warn" | "risk", string> = {
  ok: "text-ok",
  warn: "text-warn",
  risk: "text-risk",
};

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function daysSince(iso: string, now: Date): number {
  const then = new Date(iso + "T00:00:00Z").getTime();
  return Math.round((now.getTime() - then) / 86_400_000);
}
