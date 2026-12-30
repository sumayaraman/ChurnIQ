import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  accent?: "neutral" | "aqua" | "emerald" | "rose" | "amber" | "slate";
}

const iconStyles: Record<NonNullable<StatCardProps["accent"]>, string> = {
  neutral:
    "bg-white/[0.08] text-[#c8dce0] border-white/[0.16]",
  aqua:
    "bg-[#62dde0]/[0.16] text-[#a0f0ec] border-[#a0f0ec]/[0.32]",
  emerald:
    "bg-emerald-400/[0.14] text-[#99f6e4] border-emerald-300/[0.28]",
  rose:
    "bg-rose-400/[0.16] text-[#fda4af] border-rose-300/[0.3]",
  amber:
    "bg-amber-400/[0.14] text-[#fcd34d] border-amber-300/[0.28]",
  slate:
    "bg-white/[0.07] text-[#a4bfc3] border-white/[0.14]",
};

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = "aqua",
}: StatCardProps) {
  const isHighlighted = accent === "aqua" || accent === "emerald";
  return (
    <div
      className={`card-surface card-surface-hover p-5 ${
        isHighlighted ? "glass-card-aqua" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-[#9bb4b8]">{label}</p>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md ${iconStyles[accent]}`}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" strokeWidth={1.75} />
        </div>
      </div>
      <p className="tabular-nums mt-3.5 text-[29px] leading-none font-semibold tracking-[-0.03em] text-[#f3fafa]">
        {value}
      </p>
      {subtitle && (
        <p className="mt-2.5 text-[12px] text-[#89a7ac]">{subtitle}</p>
      )}
    </div>
  );
}
