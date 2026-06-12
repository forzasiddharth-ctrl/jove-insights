"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Users,
  Clock4,
  Library,
  TrendingUp,
  Download,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";
import { LIBRARIAN_DATA } from "@/lib/mockData";
import { StatCard } from "./StatCard";
import { ChartCard } from "./ChartCard";
import { useToast } from "./Toast";

const ACCENT = "#4F46E5";
const NEUTRAL_BAR = "#C7CEDB";

type TrendMetric = "activeUsers" | "watchHours";

const TREND_META: Record<TrendMetric, { label: string; fmt: (v: number) => string }> = {
  activeUsers: { label: "Active users", fmt: (v) => v.toLocaleString() },
  watchHours: { label: "Watch hours", fmt: (v) => `${v.toLocaleString()} h` },
};

function MetricToggle({
  value,
  onChange,
}: {
  value: TrendMetric;
  onChange: (v: TrendMetric) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-hairline bg-canvas p-0.5">
      {(Object.keys(TREND_META) as TrendMetric[]).map((m) => (
        <button
          key={m}
          onClick={() => onChange(m)}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
            value === m
              ? "bg-surface text-ink-900 shadow-card"
              : "text-ink-500 hover:text-ink-700"
          }`}
        >
          {TREND_META[m].label}
        </button>
      ))}
    </div>
  );
}

export function LibrarianView() {
  const d = LIBRARIAN_DATA;
  const { toast } = useToast();
  const [trendMetric, setTrendMetric] = useState<TrendMetric>("activeUsers");
  const [deptMetric, setDeptMetric] = useState<TrendMetric>("watchHours");

  const departments = useMemo(
    () => [...d.departments].sort((a, b) => b[deptMetric] - a[deptMetric]),
    [d.departments, deptMetric]
  );
  const topDeptValue = departments.length ? departments[0][deptMetric] : 0;

  function handleExport() {
    const lines = [
      "JoVE Insights — Renewal Summary",
      "Generated for the upcoming license renewal review",
      "",
      ...d.renewalHighlights.map((h) => `• ${h}`),
      "",
      "Department usage (watch hours):",
      ...d.departments.map((x) => `  ${x.department}: ${x.watchHours.toLocaleString()} h`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jove-renewal-summary.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("Summary exported", "jove-renewal-summary.txt is ready to share.");
  }

  return (
    <div className="space-y-6">
      {/* Headline KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total active users"
          value={d.totalActiveUsers}
          caption="Across all departments, this academic year"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Total watch hours"
          value={d.totalWatchHours}
          format={(v) => `${Math.round(v).toLocaleString()}`}
          caption="Protocol video time delivered"
          icon={<Clock4 className="h-4 w-4" />}
        />
        <StatCard
          label="Licensed content used"
          value={d.licensedUsedPct}
          format={(v) => `${Math.round(v)}%`}
          caption="Titles viewed at least once"
          tone="accent"
          icon={<Library className="h-4 w-4" />}
        />
        <StatCard
          label="Year-over-year growth"
          value={d.yoyGrowthPct}
          format={(v) => `+${Math.round(v)}%`}
          caption="Active users vs. 12 months ago"
          tone="ok"
          delta={{ label: "YoY", direction: "up" }}
          icon={<TrendingUp className="h-4 w-4" />}
        />
      </div>

      {/* Trend + Departments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <ChartCard
          title="Engagement over time"
          subtitle="Trailing 12 months"
          className="lg:col-span-3"
          action={<MetricToggle value={trendMetric} onChange={setTrendMetric} />}
        >
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={d.trend}
              margin={{ top: 8, right: 12, left: -8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#8a95ab" }}
                tickLine={false}
                axisLine={{ stroke: "#E7EAEF" }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#8a95ab" }}
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={(v) =>
                  v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`
                }
              />
              <Tooltip
                cursor={{ stroke: "#C7CEDB", strokeWidth: 1 }}
                formatter={(v: number) => [
                  TREND_META[trendMetric].fmt(v),
                  TREND_META[trendMetric].label,
                ]}
                labelFormatter={(l, p) =>
                  (p?.[0]?.payload as { fullMonth: string })?.fullMonth ?? l
                }
              />
              <Line
                type="monotone"
                dataKey={trendMetric}
                stroke={ACCENT}
                strokeWidth={2.5}
                dot={{ r: 3, fill: ACCENT, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                animationDuration={650}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Usage by department"
          subtitle="Ranked by engagement"
          className="lg:col-span-2"
          action={<MetricToggle value={deptMetric} onChange={setDeptMetric} />}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={departments}
              layout="vertical"
              margin={{ top: 0, right: 44, left: 8, bottom: 0 }}
              barCategoryGap={12}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="department"
                width={88}
                tick={{ fontSize: 12, fill: "#243456" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(79,70,229,0.05)" }}
                formatter={(v: number) => [
                  TREND_META[deptMetric].fmt(v),
                  TREND_META[deptMetric].label,
                ]}
              />
              <Bar dataKey={deptMetric} radius={[0, 6, 6, 0]} animationDuration={650}>
                {departments.map((dep) => (
                  <Cell
                    key={dep.department}
                    fill={dep[deptMetric] === topDeptValue ? ACCENT : NEUTRAL_BAR}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Renewal summary + Underused content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="card flex flex-col p-6 lg:col-span-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label-meta">Ready for the renewal meeting</p>
              <h3 className="mt-1 text-lg font-bold text-ink-900">
                Renewal summary
              </h3>
            </div>
            <button
              onClick={handleExport}
              className="focus-accent inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-white shadow-card transition-colors hover:bg-accent-hover"
            >
              <Download className="h-4 w-4" />
              Export summary
            </button>
          </div>
          <ul className="mt-5 space-y-3">
            {d.renewalHighlights.map((h) => (
              <li key={h} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ok" />
                <span className="text-sm leading-relaxed text-ink-700">{h}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-xl bg-accent-softer p-3.5 text-sm leading-relaxed text-ink-600">
            Engagement is concentrated in high-enrolment lab courses and growing
            year over year — a strong evidence base for continued licensing.
          </p>
        </section>

        <section className="card flex flex-col p-6 lg:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-softer text-accent">
              <Lightbulb className="h-4 w-4" />
            </span>
            <div>
              <p className="label-meta">Upsell &amp; training opportunity</p>
              <h3 className="text-base font-semibold text-ink-900">
                Underused collections
              </h3>
            </div>
          </div>
          <ul className="mt-4 space-y-4">
            {d.subjects.slice(0, 3).map((s) => (
              <li key={s.subject}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-ink-800">
                    {s.subject}
                  </span>
                  <span className="nums text-sm font-bold text-accent">
                    {s.usagePct}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-500"
                    style={{ width: `${s.usagePct}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-ink-400">
                  {s.licensedTitles} licensed titles · low adoption
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-5 text-sm leading-relaxed text-ink-500">
            Targeted faculty workshops on these collections could lift usage
            before renewal.
          </p>
        </section>
      </div>
    </div>
  );
}
