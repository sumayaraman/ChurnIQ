interface ChurnIQLogoProps {
  compact?: boolean;
}

export function ChurnIQLogo({ compact = false }: ChurnIQLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-emerald-200/80 bg-emerald-50 text-emerald-700 shadow-[0_1px_2px_rgba(5,150,105,0.08)]"
        aria-hidden="true"
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 16.5L9.2 11.3L13 14.8L20 7.2"
            stroke="#059669"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="7.2" r="2.2" fill="#059669" />
          <path
            d="M4 20H20"
            stroke="#94A3B8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-[16.5px] font-semibold tracking-[-0.025em] text-[#101828]">
          Churn<span className="text-emerald-600">IQ</span>
        </span>
      )}
    </span>
  );
}
