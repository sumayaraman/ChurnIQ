export function GlassCard({
  children,
  className = "",
  highlight = false,
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
  hover?: boolean;
}) {
  return (
    <div
      className={`card-surface ${highlight ? "glass-card-aqua" : ""} ${
        hover ? "card-surface-hover" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function GlassChartTooltipStyle() {
  return {
    backgroundColor: "rgba(7, 26, 30, 0.86)",
    border: "1px solid rgba(160, 240, 236, 0.28)",
    borderRadius: "14px",
    boxShadow:
      "inset 0 1px 0 rgba(255,255,255,0.2), 0 18px 40px -12px rgba(0,0,0,0.65)",
    backdropFilter: "blur(24px) saturate(160%)",
    fontSize: "12px",
    color: "#f3fafa",
  };
}
