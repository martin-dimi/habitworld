type Props = {
  label: string;
  value: number;
  unit?: string;
};

export function StatCard({ label, value, unit }: Props) {
  return (
    <div className="rounded-[14px] border border-[#1a1814] bg-[#111110] px-[16px] py-[14px]">
      <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#615c52] uppercase">
        {label}
      </p>
      <p className="mt-[10px] font-serif text-[44px] leading-[0.9] italic text-[#f4efe2] tabular-nums">
        {value}
        {unit && (
          <span className="ml-[8px] font-sans text-[11px] font-normal not-italic tracking-wide text-[#615c52] lowercase">
            {unit}
          </span>
        )}
      </p>
    </div>
  );
}
