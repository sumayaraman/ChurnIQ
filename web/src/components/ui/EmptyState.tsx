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
    <div className="card-surface flex flex-col items-center justify-center border-dashed border-white/[0.2] px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a0f0ec]/25 bg-[#62dde0]/[0.1] text-[#a0f0ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </div>
      <h3 className="mt-4 text-[14.5px] font-semibold text-[#f3fafa]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-[#9bb4b8]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
