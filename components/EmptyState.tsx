import { SearchX } from "lucide-react";

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-canvas text-ink-400">
        {icon ?? <SearchX className="h-6 w-6" />}
      </span>
      <p className="mt-4 text-sm font-semibold text-ink-800">{title}</p>
      {description && (
        <p className="mt-1 max-w-xs text-sm text-ink-500">{description}</p>
      )}
    </div>
  );
}
