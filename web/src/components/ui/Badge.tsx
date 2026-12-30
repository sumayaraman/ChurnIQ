import type { RiskLevel } from "@/types/churn";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "emerald" | "low" | "medium" | "high" | "outline";
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-[#f2f4f7] text-[#344054] border-[#eaecf0]",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  medium: "bg-amber-50 text-amber-700 border-amber-200/80",
  high: "bg-rose-50 text-rose-700 border-rose-200/80",
  outline: "bg-white text-[#475467] border-[#d0d5dd]",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const variant =
    level === "High" ? "high" : level === "Medium" ? "medium" : "low";
  const dot =
    level === "High"
      ? "bg-rose-500"
      : level === "Medium"
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <Badge variant={variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {level} Risk
    </Badge>
  );
}
