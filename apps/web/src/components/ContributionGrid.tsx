import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { buildCalendar, monthMarkers } from '../lib/date';

type Props = {
  habitId: string;
  color: string;
};

const CELL = 13;
const GAP = 4;

export function ContributionGrid({ habitId, color }: Props) {
  const qc = useQueryClient();
  const { data: completions } = useQuery({
    queryKey: ['completions', habitId],
    queryFn: () => api.listCompletions(habitId),
  });

  const toggle = useMutation({
    mutationFn: (date: string) => api.toggleCompletion(habitId, date),
    onMutate: async (date) => {
      await qc.cancelQueries({ queryKey: ['completions', habitId] });
      const prev = qc.getQueryData<Array<{ id: string; habitId: string; date: string }>>([
        'completions',
        habitId,
      ]);
      qc.setQueryData<Array<{ id: string; habitId: string; date: string }>>(
        ['completions', habitId],
        (cur = []) => {
          const has = cur.find((c) => c.date === date);
          if (has) return cur.filter((c) => c.date !== date);
          return [...cur, { id: `tmp-${date}`, habitId, date }];
        },
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(['completions', habitId], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['completions', habitId] });
    },
  });

  const done = new Set(completions?.map((c) => c.date) ?? []);
  const columns = buildCalendar(17);
  const months = monthMarkers(columns);
  const colStep = CELL + GAP;

  return (
    <div className="relative z-10">
      <div
        className="relative mb-2 h-4 text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600"
        style={{ width: `${columns.length * colStep}px` }}
      >
        {months.map((m) => (
          <span key={m.col} className="absolute top-0" style={{ left: `${m.col * colStep}px` }}>
            {m.label}
          </span>
        ))}
      </div>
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
                  aria-label={`${cell.date}${isDone ? ' (completed)' : ''}`}
                  title={cell.date}
                >
                  <span
                    className="cell"
                    style={{
                      background: cell.isFuture
                        ? 'rgba(255,255,255,0.02)'
                        : isDone
                          ? color
                          : undefined,
                      boxShadow: isDone ? `0 0 10px ${color}55` : undefined,
                      outline: cell.isToday
                        ? `1.5px solid ${isDone ? 'rgba(255,255,255,0.85)' : color}`
                        : undefined,
                      outlineOffset: cell.isToday ? 1 : undefined,
                      opacity: cell.isFuture ? 0.3 : 1,
                    }}
                  />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
