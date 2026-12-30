import type { RiskLevel } from "@/types/churn";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "aqua" | "emerald" | "low" | "medium" | "high" | "outline";
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral:
    "bg-white/[0.08] text-[#c8dce0] border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
  aqua:
    "bg-[#62dde0]/[0.16] text-[#a0f0ec] border-[#a0f0ec]/[0.34] shadow-[inset_0_1px_0_rgba(220,252,250,0.28)]",
  emerald:
    "bg-[#62dde0]/[0.16] text-[#a0f0ec] border-[#a0f0ec]/[0.34] shadow-[inset_0_1px_0_rgba(220,252,250,0.28)]",
  low:
    "bg-emerald-400/[0.14] text-[#99f6e4] border-emerald-300/[0.3] shadow-[inset_0_1px_0_rgba(209,250,229,0.2)]",
  medium:
    "bg-amber-400/[0.14] text-[#fcd9a0] border-amber-300/[0.32] shadow-[inset_0_1px_0_rgba(254,243,199,0.2)]",
  high:
    "bg-rose-400/[0.16] text-[#fecdd3] border-rose-300/[0.34] shadow-[inset_0_1px_0_rgba(255,228,230,0.2)]",
  outline:
    "bg-white/[0.04] text-[#b4cdd1] border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap backdrop-blur-md ${variantClasses[variant]} ${className}`}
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
      ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.7)]"
      : level === "Medium"
      ? "bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.6)]"
      : "bg-[#62dde0] shadow-[0_0_8px_rgba(98,221,224,0.7)]";

  return (
    <Badge variant={variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {level} Risk
    </Badge>
  );
}
