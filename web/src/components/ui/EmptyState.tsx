import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d0d5dd] bg-[#f9fafb] px-6 py-14 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#eaecf0] bg-white text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-[#101828]">{title}</h3>
      <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-[#667085]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
