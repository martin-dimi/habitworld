import { Card } from './ui/card';
import { Kicker } from './ui/kicker';

type Props = {
  label: string;
  value: number;
  unit?: string;
};

export function StatCard({ label, value, unit }: Props) {
  return (
    <Card className="px-4 py-3.5">
      <Kicker>{label}</Kicker>
      <p className="mt-2.5 font-serif text-[44px] leading-[0.9] italic text-foreground tabular-nums">
        {value}
        {unit && (
          <span className="ml-2 font-sans text-[11px] font-normal not-italic tracking-wide text-ink-subtle lowercase">
            {unit}
          </span>
        )}
      </p>
    </Card>
  );
}
