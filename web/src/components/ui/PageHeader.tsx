interface PageHeaderProps {
  title: string;
  description: string;
  eyebrow?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#eaecf0] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        {eyebrow && (
          <p className="text-[11px] font-semibold tracking-[0.08em] text-emerald-700 uppercase">
            {eyebrow}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[#101828] sm:text-[26px]">
            {title}
          </h1>
          {badge}
        </div>
        <p className="max-w-2xl text-[13.5px] leading-relaxed text-[#667085]">
          {description}
        </p>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}
