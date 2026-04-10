import { monthlyBuckets } from '../lib/habit-stats';

type Props = {
  dates: Set<string>;
  color: string;
};

export function MonthlyChart({ dates, color }: Props) {
  const buckets = monthlyBuckets(dates, 12);
  const max = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <div className="flex h-[140px] items-end gap-[10px]">
      {buckets.map((b, i) => {
        const h = (b.count / max) * 100;
        const isCurrent = i === buckets.length - 1;
        return (
          <div key={b.key} className="flex flex-1 flex-col items-center gap-[10px]">
            <div className="relative flex w-full flex-1 flex-col justify-end">
              <div
                className="relative w-full rounded-t-[2px] transition-all duration-300"
                style={{
                  height: `${Math.max(h, 2)}%`,
                  background: color,
                  opacity: isCurrent ? 1 : 0.82,
                }}
              >
                <span
                  className="absolute -top-[18px] left-1/2 -translate-x-1/2 font-mono text-[9px] tabular-nums text-[#8a8578]"
                  style={{ color: b.count === 0 ? '#3d3a32' : undefined }}
                >
                  {b.count}
                </span>
              </div>
            </div>
            <span className="font-mono text-[9px] tracking-[0.06em] text-[#615c52] uppercase">
              {b.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
