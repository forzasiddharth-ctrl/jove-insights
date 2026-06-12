"use client";

import { GraduationCap, Library } from "lucide-react";

export type Role = "faculty" | "librarian";

const ROLES: { id: Role; label: string; icon: React.ReactNode }[] = [
  { id: "faculty", label: "Faculty", icon: <GraduationCap className="h-4 w-4" /> },
  { id: "librarian", label: "Librarian", icon: <Library className="h-4 w-4" /> },
];

export function RoleToggle({
  role,
  onChange,
}: {
  role: Role;
  onChange: (r: Role) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Switch role"
      className="relative inline-flex items-center rounded-xl border border-hairline bg-canvas p-1"
    >
      {ROLES.map((r) => {
        const active = r.id === role;
        return (
          <button
            key={r.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(r.id)}
            className={`relative z-10 inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors duration-200 ${
              active
                ? "bg-surface text-ink-900 shadow-card"
                : "text-ink-500 hover:text-ink-700"
            }`}
          >
            {r.icon}
            {r.label}
          </button>
        );
      })}
    </div>
  );
}
