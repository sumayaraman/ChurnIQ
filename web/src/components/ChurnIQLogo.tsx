interface ChurnIQLogoProps {
  compact?: boolean;
  tone?: "dark" | "light";
}

export function ChurnIQLogo({ compact = false, tone = "dark" }: ChurnIQLogoProps) {
  const textColor = tone === "light" ? "text-white" : "text-slate-900";
  const accentColor = tone === "light" ? "text-indigo-300" : "text-indigo-600";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white ring-1 ring-slate-900/10"
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 16.5L9.2 11.3L13 14.8L20 7"
            stroke="#818CF8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="7" r="2.2" fill="#FFFFFF" />
          <path
            d="M4 20H20"
            stroke="#475569"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className={`text-[17px] font-semibold tracking-tight ${textColor}`}>
          Churn<span className={accentColor}>IQ</span>
        </span>
      )}
    </span>
  );
}
