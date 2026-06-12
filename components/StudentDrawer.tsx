"use client";

import { useEffect, useState } from "react";
import { X, Clock, CalendarDays } from "lucide-react";
import type { Student } from "@/lib/types";
import { getVideo } from "@/lib/mockData";
import { STATUS_META, scoreTone, TONE_TEXT, formatDate } from "@/lib/status";
import { StatusPill } from "./StatusPill";

function MiniBar({ pct, tone }: { pct: number; tone: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${tone}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function StudentDrawer({
  student,
  onClose,
}: {
  student: Student | null;
  onClose: () => void;
}) {
  const open = student != null;
  // Keep the last student around so content stays put during the exit slide.
  const [shown, setShown] = useState<Student | null>(student);

  useEffect(() => {
    if (student) setShown(student);
  }, [student]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const data = shown;

  return (
    <div
      className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink-900/30 backdrop-blur-[1px] transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={data ? `${data.name} — engagement detail` : "Student detail"}
        className={`absolute right-0 top-0 flex h-full w-full max-w-[30rem] flex-col bg-surface shadow-drawer transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {data && (
          <>
            <header className="flex items-start justify-between gap-4 border-b border-hairline p-6">
              <div className="min-w-0">
                <p className="label-meta">Student detail</p>
                <h2 className="mt-1 truncate text-xl font-bold text-ink-900">
                  {data.name}
                </h2>
                <div className="mt-2.5">
                  <StatusPill status={data.status} />
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-canvas hover:text-ink-700"
                aria-label="Close panel"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="grid grid-cols-3 gap-px border-b border-hairline bg-hairline">
              {[
                { label: "Avg watch", value: `${data.avgWatch}%`, tone: scoreTone(data.avgWatch) },
                { label: "Avg quiz", value: `${data.avgQuiz}%`, tone: scoreTone(data.avgQuiz) },
                { label: "Videos", value: `${data.videos.filter((v) => v.watchPct > 0).length}/${data.videos.length}`, tone: "ok" as const },
              ].map((s) => (
                <div key={s.label} className="bg-surface p-4 text-center">
                  <p className="label-meta">{s.label}</p>
                  <p className={`nums mt-1.5 text-xl font-bold ${TONE_TEXT[s.tone]}`}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="thin-scroll flex-1 overflow-y-auto p-6">
              <div className="mb-3 flex items-center gap-2 text-ink-500">
                <CalendarDays className="h-4 w-4" />
                <span className="text-sm">
                  Last active {formatDate(data.lastActive)}
                </span>
              </div>
              <p className="label-meta mb-3">Per-video engagement</p>
              <ul className="space-y-3">
                {data.videos.map((sv) => {
                  const v = getVideo(sv.videoId);
                  if (!v) return null;
                  const started = sv.watchPct > 0;
                  const watchTone =
                    scoreTone(sv.watchPct) === "ok"
                      ? "bg-ok"
                      : scoreTone(sv.watchPct) === "warn"
                      ? "bg-warn"
                      : "bg-risk";
                  return (
                    <li
                      key={sv.videoId}
                      className="rounded-xl border border-hairline p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">
                            {v.title}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-400">{v.concept}</p>
                        </div>
                        {sv.quizScore != null ? (
                          <span
                            className={`nums shrink-0 rounded-md bg-canvas px-2 py-1 text-xs font-bold ${
                              TONE_TEXT[scoreTone(sv.quizScore)]
                            }`}
                          >
                            Quiz {sv.quizScore}%
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-md bg-canvas px-2 py-1 text-xs font-medium text-ink-400">
                            No quiz
                          </span>
                        )}
                      </div>
                      {started ? (
                        <div className="mt-3">
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="text-ink-400">Watched</span>
                            <span className="nums font-semibold text-ink-700">
                              {sv.watchPct}%
                            </span>
                          </div>
                          <MiniBar pct={sv.watchPct} tone={watchTone} />
                        </div>
                      ) : (
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-ink-400">
                          <Clock className="h-3.5 w-3.5" /> Not started
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
