import type { Habit } from '@habitworld/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { api } from '../lib/api';
import { todayIso } from '../lib/date';
import { completionsQuery } from '../lib/queries';
import { ContributionGrid } from './ContributionGrid';

type Props = { habit: Habit; index: number };
type CompletionRow = { id: string; habitId: string; date: string };

export function HabitCard({ habit, index }: Props) {
  const qc = useQueryClient();
  const { data: completions } = useQuery(completionsQuery(habit.id));
  const today = todayIso();
  const done = new Set(completions?.map((c) => c.date) ?? []);
  const isDoneToday = done.has(today);

  const toggleToday = useMutation({
    mutationFn: () => api.toggleCompletion(habit.id, today),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ['completions', habit.id] });
      const prev = qc.getQueryData<CompletionRow[]>(['completions', habit.id]);
      qc.setQueryData<CompletionRow[]>(['completions', habit.id], (cur = []) => {
        if (cur.find((c) => c.date === today)) {
          return cur.filter((c) => c.date !== today);
        }
        return [...cur, { id: `tmp-${today}`, habitId: habit.id, date: today }];
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(['completions', habit.id], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['completions', habit.id] }),
  });

  return (
    <article
      className="habit-card rise-in"
      style={
        {
          ['--habit-color' as string]: habit.color,
          animationDelay: `${Math.min(index, 10) * 50}ms`,
        } as React.CSSProperties
      }
    >
      <header className="mb-4 flex items-center gap-3">
        <div className="icon-chip">{habit.icon ?? '·'}</div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-semibold leading-tight text-zinc-50">
            {habit.name}
          </h2>
          {habit.description && (
            <p className="mt-0.5 line-clamp-1 text-[12.5px] text-zinc-500">
              {habit.description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => toggleToday.mutate()}
          className="today-btn"
          data-done={isDoneToday ? 'true' : 'false'}
          aria-label={isDoneToday ? 'Mark as not done today' : 'Mark as done today'}
        >
          <Check size={18} strokeWidth={3} />
        </button>
      </header>
      <ContributionGrid habitId={habit.id} />
    </article>
  );
}
