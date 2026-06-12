"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  PlayCircle,
  Gauge,
  GraduationCap,
  AlertTriangle,
  ArrowUpDown,
  TrendingDown,
} from "lucide-react";
import {
  COURSES,
  TODAY,
  videosForCourse,
  studentsForCourse,
  dropoffForVideo,
  conceptMastery,
} from "@/lib/mockData";
import type { Student } from "@/lib/types";
import { scoreTone, daysSince, formatDate } from "@/lib/status";
import { StatCard } from "./StatCard";
import { ChartCard } from "./ChartCard";
import { Select } from "./Select";
import { StatusPill } from "./StatusPill";
import { StudentDrawer } from "./StudentDrawer";
import { EmptyState } from "./EmptyState";

type SortKey = "name" | "avgWatch" | "avgQuiz" | "lastActive";
type SortDir = "asc" | "desc";

const TIME_WINDOWS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "180", label: "Last 6 months" },
  { value: "all", label: "All time" },
];

const ACCENT = "#4F46E5";
const NEUTRAL_BAR = "#C7CEDB";

function watchToneHex(pct: number) {
  const t = scoreTone(pct);
  return t === "ok" ? "#15803D" : t === "warn" ? "#B45309" : "#B91C1C";
}

function CompletionCell({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, backgroundColor: watchToneHex(value) }}
        />
      </div>
      <span className="nums w-9 text-sm font-semibold text-ink-700">{value}%</span>
    </div>
  );
}

export function FacultyView() {
  const [courseId, setCourseId] = useState(COURSES[0].id);
  const [videoFilter, setVideoFilter] = useState("all");
  const [timeWindow, setTimeWindow] = useState("90");
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "avgWatch",
    dir: "asc",
  });
  const [selected, setSelected] = useState<Student | null>(null);

  const course = useMemo(() => COURSES.find((c) => c.id === courseId)!, [courseId]);
  const courseVideos = useMemo(() => videosForCourse(courseId), [courseId]);

  // Default drop-off video tracks the video filter, else the hardest protocol.
  const [dropoffOverride, setDropoffOverride] = useState<string | null>(null);
  const dropoffVideoId =
    videoFilter !== "all"
      ? videoFilter
      : dropoffOverride && courseVideos.some((v) => v.id === dropoffOverride)
      ? dropoffOverride
      : courseVideos[0].id;

  const students = useMemo(() => {
    let list = studentsForCourse(courseId);
    if (timeWindow !== "all") {
      const limit = Number(timeWindow);
      list = list.filter((s) => daysSince(s.lastActive, TODAY) <= limit);
    }
    if (videoFilter !== "all") {
      list = list.filter(
        (s) => s.videos.find((v) => v.videoId === videoFilter)?.watchPct
      );
    }
    return list;
  }, [courseId, timeWindow, videoFilter]);

  const sortedStudents = useMemo(() => {
    const arr = [...students];
    const dir = sort.dir === "asc" ? 1 : -1;
    arr.sort((a, b) => {
      if (sort.key === "name") return a.name.localeCompare(b.name) * dir;
      if (sort.key === "lastActive")
        return (a.lastActive < b.lastActive ? -1 : 1) * dir;
      return (a[sort.key] - b[sort.key]) * dir;
    });
    return arr;
  }, [students, sort]);

  const metrics = useMemo(() => {
    const n = students.length;
    const avgWatch = n
      ? Math.round(students.reduce((a, s) => a + s.avgWatch, 0) / n)
      : 0;
    const avgQuiz = n
      ? Math.round(students.reduce((a, s) => a + s.avgQuiz, 0) / n)
      : 0;
    const atRisk = students.filter((s) => s.status === "at-risk").length;
    const assignedVideos = videoFilter !== "all" ? 1 : courseVideos.length;
    return { n, avgWatch, avgQuiz, atRisk, assignedVideos };
  }, [students, courseVideos.length, videoFilter]);

  const dropoff = useMemo(() => dropoffForVideo(dropoffVideoId), [dropoffVideoId]);
  const dropoffVideo = courseVideos.find((v) => v.id === dropoffVideoId);
  const endRetention = dropoff.length ? dropoff[dropoff.length - 1].retention : 0;
  const biggestDrop = useMemo(() => {
    let max = { from: dropoff[0], to: dropoff[0], delta: 0 };
    for (let i = 1; i < dropoff.length; i++) {
      const delta = dropoff[i - 1].retention - dropoff[i].retention;
      if (delta > max.delta) max = { from: dropoff[i - 1], to: dropoff[i], delta };
    }
    return max;
  }, [dropoff]);

  const concepts = useMemo(() => {
    const all = conceptMastery(students);
    if (videoFilter !== "all" && dropoffVideo) {
      return all.filter((c) => c.concept === dropoffVideo.concept);
    }
    return all;
  }, [students, videoFilter, dropoffVideo]);
  const weakestScore = concepts.length
    ? Math.min(...concepts.map((c) => c.avgScore))
    : 0;

  function toggleSort(key: SortKey) {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "name" ? "asc" : "asc" }
    );
  }

  const videoOptions = [
    { value: "all", label: "All assigned videos" },
    ...courseVideos.map((v) => ({ value: v.id, label: v.title })),
  ];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-hairline bg-surface p-4 shadow-card sm:flex-row sm:flex-wrap sm:items-end">
        <Select
          label="Course"
          value={courseId}
          onChange={(v) => {
            setCourseId(v);
            setVideoFilter("all");
            setDropoffOverride(null);
          }}
          options={COURSES.map((c) => ({
            value: c.id,
            label: `${c.code} — ${c.name}`,
          }))}
          className="w-full sm:w-72"
        />
        <Select
          label="Assigned video"
          value={videoFilter}
          onChange={setVideoFilter}
          options={videoOptions}
          className="w-full sm:w-72"
        />
        <Select
          label="Time window"
          value={timeWindow}
          onChange={setTimeWindow}
          options={TIME_WINDOWS}
          className="w-full sm:w-48"
        />
        <p className="text-sm text-ink-500 sm:ml-auto sm:pb-2">
          <span className="nums font-semibold text-ink-800">{metrics.n}</span>{" "}
          students in view
        </p>
      </div>

      {/* Class overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Assigned videos"
          value={metrics.assignedVideos}
          caption={`${course.code} protocol library`}
          icon={<PlayCircle className="h-4 w-4" />}
        />
        <StatCard
          label="Avg watch completion"
          value={metrics.avgWatch}
          format={(v) => `${Math.round(v)}%`}
          caption="Across students in view"
          tone={scoreTone(metrics.avgWatch)}
          icon={<Gauge className="h-4 w-4" />}
        />
        <StatCard
          label="Avg quiz score"
          value={metrics.avgQuiz}
          format={(v) => `${Math.round(v)}%`}
          caption="Graded attempts only"
          tone={scoreTone(metrics.avgQuiz)}
          icon={<GraduationCap className="h-4 w-4" />}
        />
        <StatCard
          label="Students at risk"
          value={metrics.atRisk}
          caption={
            metrics.n
              ? `${Math.round((metrics.atRisk / metrics.n) * 100)}% of the cohort`
              : "No students in view"
          }
          tone={metrics.atRisk > 0 ? "risk" : "ok"}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <ChartCard
          title="Where students drop off"
          subtitle={dropoffVideo?.title}
          className="lg:col-span-3"
          action={
            <Select
              value={dropoffVideoId}
              onChange={(v) => setDropoffOverride(v)}
              options={courseVideos.map((v) => ({ value: v.id, label: v.title }))}
              className="w-52"
            />
          }
        >
          <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <span className="text-ink-500">
              Ends at{" "}
              <span className="nums font-semibold text-ink-800">{endRetention}%</span>{" "}
              still watching
            </span>
            {biggestDrop.delta > 6 && biggestDrop.to && (
              <span className="inline-flex items-center gap-1.5 text-risk">
                <TrendingDown className="h-4 w-4" />
                <span className="font-semibold">
                  −{Math.round(biggestDrop.delta)}%
                </span>{" "}
                <span className="text-ink-500">
                  cliff near {biggestDrop.to.label}
                </span>
              </span>
            )}
          </div>
          <ResponsiveContainer width="100%" height={264}>
            <AreaChart
              data={dropoff}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="dropoffFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={ACCENT} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={ACCENT} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#8a95ab" }}
                tickLine={false}
                axisLine={{ stroke: "#E7EAEF" }}
                interval={Math.floor(dropoff.length / 6)}
                minTickGap={20}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: "#8a95ab" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
                width={44}
              />
              <Tooltip
                cursor={{ stroke: "#C7CEDB", strokeWidth: 1 }}
                formatter={(v: number) => [`${v}% still watching`, "Retention"]}
                labelFormatter={(l) => `At ${l}`}
              />
              <ReferenceLine y={50} stroke="#E7EAEF" strokeDasharray="4 4" />
              <Area
                type="monotone"
                dataKey="retention"
                stroke={ACCENT}
                strokeWidth={2.5}
                fill="url(#dropoffFill)"
                animationDuration={650}
                dot={false}
                activeDot={{ r: 4, fill: ACCENT }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Concept mastery"
          subtitle="Avg quiz score by concept — weakest highlighted"
          className="lg:col-span-2"
        >
          {concepts.length === 0 ? (
            <EmptyState
              title="No graded attempts yet"
              description="Quiz scores will appear here once students complete assessments."
            />
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(220, concepts.length * 42)}>
              <BarChart
                data={concepts}
                layout="vertical"
                margin={{ top: 0, right: 36, left: 8, bottom: 0 }}
                barCategoryGap={10}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#EEF0F4"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  hide
                />
                <YAxis
                  type="category"
                  dataKey="concept"
                  width={132}
                  tick={{ fontSize: 12, fill: "#243456" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(79,70,229,0.05)" }}
                  formatter={(v: number, _n, p) => [
                    `${v}% avg · ${(p?.payload as { attempts: number }).attempts} attempts`,
                    "Mastery",
                  ]}
                />
                <Bar dataKey="avgScore" radius={[0, 6, 6, 0]} animationDuration={650}>
                  {concepts.map((c) => (
                    <Cell
                      key={c.concept}
                      fill={c.avgScore === weakestScore ? ACCENT : NEUTRAL_BAR}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Per-student table */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-hairline p-5">
          <div>
            <h3 className="text-base font-semibold text-ink-900">Student roster</h3>
            <p className="mt-0.5 text-sm text-ink-500">
              Click a row to open per-video detail
            </p>
          </div>
        </div>
        {sortedStudents.length === 0 ? (
          <EmptyState
            title="No students match these filters"
            description="Try widening the time window or selecting all assigned videos."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-hairline">
                  <Th onClick={() => toggleSort("name")} active={sort.key === "name"} dir={sort.dir}>
                    Student
                  </Th>
                  <Th onClick={() => toggleSort("avgWatch")} active={sort.key === "avgWatch"} dir={sort.dir}>
                    Watch completion
                  </Th>
                  <Th onClick={() => toggleSort("avgQuiz")} active={sort.key === "avgQuiz"} dir={sort.dir}>
                    Quiz score
                  </Th>
                  <Th onClick={() => toggleSort("lastActive")} active={sort.key === "lastActive"} dir={sort.dir}>
                    Last active
                  </Th>
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedStudents.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(s);
                      }
                    }}
                    className="cursor-pointer border-b border-hairline/70 outline-none transition-colors last:border-0 hover:bg-accent-softer focus-visible:bg-accent-softer"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-canvas text-xs font-bold text-ink-600">
                          {s.name
                            .split(" ")
                            .map((p) => p[0])
                            .join("")}
                        </span>
                        <span className="text-sm font-medium text-ink-900">
                          {s.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <CompletionCell value={s.avgWatch} />
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className="nums text-sm font-semibold"
                        style={{ color: watchToneHex(s.avgQuiz) }}
                      >
                        {s.avgQuiz}%
                      </span>
                    </td>
                    <td className="nums px-5 py-3.5 text-sm text-ink-500">
                      {formatDate(s.lastActive)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill status={s.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <StudentDrawer student={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function Th({
  children,
  onClick,
  active,
  dir,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  dir: SortDir;
}) {
  return (
    <th className="px-5 py-3">
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
          active ? "text-ink-800" : "text-ink-400 hover:text-ink-600"
        }`}
      >
        {children}
        <ArrowUpDown
          className={`h-3 w-3 ${active ? "opacity-100" : "opacity-40"}`}
        />
        {active && <span className="sr-only">{dir === "asc" ? "ascending" : "descending"}</span>}
      </button>
    </th>
  );
}
