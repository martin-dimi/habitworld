import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { buildCalendar } from '../lib/date';
import { completionsQuery } from '../lib/queries';

const WEEKS = 30;

type CompletionRow = { id: string; habitId: string; date: string };
type Props = { habitId: string };

export function ContributionGrid({ habitId }: Props) {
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
  const cells = buildCalendar(WEEKS).flat();

  return (
    <div className="mx-auto grid w-full max-w-[440px] grid-flow-col grid-cols-[repeat(30,minmax(0,1fr))] grid-rows-[repeat(7,auto)] gap-[2px]">
      {cells.map((cell) => {
        const isDone = done.has(cell.date);
        return (
          <button
            key={cell.date}
            type="button"
            disabled={cell.isFuture}
            onClick={() => toggle.mutate(cell.date)}
            aria-label={cell.date}
            title={cell.date}
            className="group m-0 block aspect-square w-full cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default"
          >
            <span
              data-done={isDone ? 'true' : undefined}
              data-future={cell.isFuture ? 'true' : undefined}
              data-today={cell.isToday ? 'true' : undefined}
              className="block h-full w-full rounded-[2.5px] bg-[color-mix(in_oklab,var(--habit-color)_22%,#000)] transition-[background-color,transform] duration-150 group-hover:scale-[1.3] group-disabled:scale-100 data-[done=true]:bg-[var(--habit-color)] data-[future=true]:bg-[color-mix(in_oklab,var(--habit-color)_7%,#000)] data-[today=true]:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.5)] data-[today=true]:data-[done=true]:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.85)]"
            />
          </button>
        );
      })}
    </div>
  );
}
