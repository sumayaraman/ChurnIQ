import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: "neutral" | "emerald" | "rose" | "amber" | "slate";
}

const iconStyles: Record<NonNullable<StatCardProps["accent"]>, string> = {
  neutral: "bg-[#f2f4f7] text-[#475467] border-[#eaecf0]",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  rose: "bg-rose-50 text-rose-600 border-rose-200/70",
  amber: "bg-amber-50 text-amber-600 border-amber-200/70",
  slate: "bg-[#f4f5f7] text-[#344054] border-[#eaecf0]",
};

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = "neutral",
}: StatCardProps) {
  return (
    <div className="card-surface card-surface-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-[#667085]">{label}</p>
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconStyles[accent]}`}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </div>
      </div>
      <p className="tabular-nums mt-3 text-[26px] font-semibold tracking-[-0.025em] text-[#101828]">
        {value}
      </p>
      {subtitle && (
        <p className="mt-1.5 text-[12px] text-[#667085]">{subtitle}</p>
      )}
    </div>
  );
}
