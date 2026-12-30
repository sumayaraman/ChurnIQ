interface ChurnIQLogoProps {
  compact?: boolean;
}

export function ChurnIQLogo({ compact = false }: ChurnIQLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className="relative flex h-9 w-9 items-center justify-center rounded-[12px] border border-[#a0f0ec]/35 bg-gradient-to-br from-[#a0f0ec]/25 via-[#62dde0]/12 to-transparent shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_6px_18px_-6px_rgba(0,0,0,0.5)] backdrop-blur-xl"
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
            d="M4 16.5L9.2 11.3L13 14.8L20 7.2"
            stroke="#A0F0EC"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="7.2" r="2.3" fill="#62DDE0" />
          <path
            d="M4 20H20"
            stroke="rgba(243,250,250,0.35)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-[17px] font-semibold tracking-[-0.025em] text-[#f3fafa]">
          Churn<span className="text-[#62dde0]">IQ</span>
        </span>
      )}
    </span>
  );
}
