import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { buildCalendar } from '../lib/date';
import { completionsQuery } from '../lib/queries';

const CELL = 14;
const GAP = 3;
const WEEKS = 26;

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
  const columns = buildCalendar(WEEKS);

  return (
    <div
      className="flex"
      style={
        {
          gap: `${GAP}px`,
          ['--cell-size' as string]: `${CELL}px`,
        } as React.CSSProperties
      }
    >
      {columns.map((col, cIdx) => (
        <div key={cIdx} className="flex flex-col" style={{ gap: `${GAP}px` }}>
          {col.map((cell) => {
            const isDone = done.has(cell.date);
            return (
              <button
                key={cell.date}
                type="button"
                className="cell-button"
                disabled={cell.isFuture}
                onClick={() => toggle.mutate(cell.date)}
                aria-label={cell.date}
                title={cell.date}
              >
                <span
                  className="cell"
                  data-done={isDone ? 'true' : undefined}
                  data-future={cell.isFuture ? 'true' : undefined}
                  data-today={cell.isToday ? 'true' : undefined}
                />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
