import type { RiskLevel } from "@/types/churn";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "indigo" | "low" | "medium" | "high" | "navy";
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  low: "bg-teal-50 text-teal-800 border-teal-200",
  medium: "bg-amber-50 text-amber-800 border-amber-200",
  high: "bg-rose-50 text-rose-800 border-rose-200",
  navy: "bg-slate-900 text-white border-slate-900",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${variantClasses[variant]} ${className}`}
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
      ? "bg-rose-600"
      : level === "Medium"
      ? "bg-amber-600"
      : "bg-teal-600";

  return (
    <Badge variant={variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {level} Risk
    </Badge>
  );
}
