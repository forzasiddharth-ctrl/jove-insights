"use client";

import { useEffect, useState } from "react";
import { FlaskConical } from "lucide-react";
import { RoleToggle, type Role } from "@/components/RoleToggle";
import { ToastProvider } from "@/components/Toast";
import { FacultyView } from "@/components/FacultyView";
import { LibrarianView } from "@/components/LibrarianView";
import {
  StatCardSkeleton,
  ChartSkeleton,
  TableSkeleton,
} from "@/components/Shimmer";

const HEADERS: Record<Role, { title: string; subtitle: string }> = {
  faculty: {
    title: "Class engagement",
    subtitle:
      "See exactly how your students are progressing through assigned protocols — per student, per concept.",
  },
  librarian: {
    title: "Institutional usage",
    subtitle:
      "The evidence base for your license renewal — adoption, growth, and where there's room to grow.",
  },
};

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="h-[4.5rem] w-full rounded-2xl border border-hairline bg-surface shadow-card" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartSkeleton height={264} />
        </div>
        <div className="lg:col-span-2">
          <ChartSkeleton height={264} />
        </div>
      </div>
      <TableSkeleton rows={6} />
    </div>
  );
}

export default function Home() {
  const [role, setRole] = useState<Role>("faculty");
  const [loading, setLoading] = useState(true);

  // Brief shimmer on first mount so the dashboard never flashes empty.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 750);
    return () => clearTimeout(t);
  }, []);

  const header = HEADERS[role];

  return (
    <ToastProvider>
      <div className="min-h-screen">
        {/* Top navigation */}
        <header className="sticky top-0 z-30 border-b border-hairline bg-surface/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-900 text-white">
                <FlaskConical className="h-5 w-5" />
              </span>
              <div className="leading-none">
                <span className="text-[1.05rem] font-bold tracking-tight text-ink-900">
                  JoVE
                </span>
                <span className="ml-1 text-[1.05rem] font-medium tracking-tight text-ink-400">
                  Insights
                </span>
              </div>
            </div>
            <RoleToggle role={role} onChange={setRole} />
          </div>
        </header>

        {/* Page body */}
        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="label-meta">
              {role === "faculty" ? "Faculty view" : "Librarian view"}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink-900 sm:text-[1.75rem]">
              {header.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ink-500">
              {header.subtitle}
            </p>
          </div>

          {loading ? (
            <LoadingState />
          ) : (
            <div key={role} className="animate-fade-in">
              {role === "faculty" ? <FacultyView /> : <LibrarianView />}
            </div>
          )}
        </main>

        <footer className="mx-auto max-w-7xl px-4 pb-8 pt-2 sm:px-6 lg:px-8">
          <p className="text-xs text-ink-400">
            JoVE Insights · Demonstration environment with simulated engagement
            data.
          </p>
        </footer>
      </div>
    </ToastProvider>
  );
}
