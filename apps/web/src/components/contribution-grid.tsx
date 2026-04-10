import { useQuery } from '@tanstack/react-query';
import { buildCalendar } from '../lib/date';
import { completionsQuery } from '../lib/queries';
import { useToggleCompletion } from '../lib/use-toggle-completion';
import { DayCell } from './day-cell';

type Props = {
  habitId: string;
  weeks?: number;
  interactive?: boolean;
};

export function ContributionGrid({ habitId, weeks = 45, interactive = false }: Props) {
  const { data: completions } = useQuery(completionsQuery(habitId));
  const toggle = useToggleCompletion(habitId);

  const done = new Set(completions?.map((c) => c.date) ?? []);
  const cells = buildCalendar(weeks).flat();

  return (
    <div
      className="grid w-full grid-flow-col grid-rows-[repeat(7,auto)] gap-[2px]"
      style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
    >
      {cells.map((cell) => (
        <DayCell
          key={cell.date}
          cell={cell}
          isDone={done.has(cell.date)}
          interactive={interactive}
          onToggle={interactive ? (d) => toggle.mutate(d) : undefined}
        />
      ))}
    </div>
  );
}
