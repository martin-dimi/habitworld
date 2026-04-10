import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { buildCalendar } from '../lib/date';
import { completionsQuery } from '../lib/queries';

type CompletionRow = { id: string; habitId: string; date: string };

type Props = {
  habitId: string;
  weeks?: number;
  interactive?: boolean;
};

const CELL_CLS =
  'block h-full w-full rounded-[2px] bg-[color-mix(in_oklab,var(--habit-color)_16%,#0a0908)] transition-[background-color,transform] duration-150 data-[done=true]:bg-[var(--habit-color)] data-[future=true]:bg-[color-mix(in_oklab,var(--habit-color)_5%,#0a0908)] data-[today=true]:shadow-[inset_0_0_0_1px_rgba(244,239,226,0.6)] data-[today=true]:data-[done=true]:shadow-[inset_0_0_0_1px_rgba(10,9,8,0.7)]';

export function ContributionGrid({
  habitId,
  weeks = 45,
  interactive = false,
}: Props) {
  const qc = useQueryClient();
  const { data: completions } = useQuery(completionsQuery(habitId));

  const toggle = useMutation({
    mutationFn: (date: string) => api.toggleCompletion(habitId, date),
    onMutate: async (date) => {
      await qc.cancelQueries({ queryKey: ['completions', habitId] });
      const prev = qc.getQueryData<CompletionRow[]>(['completions', habitId]);
      qc.setQueryData<CompletionRow[]>(['completions', habitId], (cur = []) => {
        if (cur.find((c) => c.date === date)) return cur.filter((c) => c.date !== date);
        return [...cur, { id: `tmp-${date}`, habitId, date }];
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(['completions', habitId], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['completions', habitId] }),
  });

  const done = new Set(completions?.map((c) => c.date) ?? []);
  const cells = buildCalendar(weeks).flat();

  return (
    <div
      className="grid w-full grid-flow-col grid-rows-[repeat(7,auto)] gap-[2px]"
      style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
    >
      {cells.map((cell) => {
        const isDone = done.has(cell.date);
        const inner = (
          <span
            data-done={isDone ? 'true' : undefined}
            data-future={cell.isFuture ? 'true' : undefined}
            data-today={cell.isToday ? 'true' : undefined}
            className={
              interactive
                ? `${CELL_CLS} group-hover:scale-[1.4] group-disabled:scale-100`
                : CELL_CLS
            }
          />
        );
        if (!interactive) {
          return (
            <div
              key={cell.date}
              className="block aspect-square w-full"
              title={cell.date}
            >
              {inner}
            </div>
          );
        }
        return (
          <button
            key={cell.date}
            type="button"
            disabled={cell.isFuture}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              toggle.mutate(cell.date);
            }}
            aria-label={cell.date}
            title={cell.date}
            className="group m-0 block aspect-square w-full cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default"
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
