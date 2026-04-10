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
      className="animate-rise-in rounded-[22px] border border-white/[0.04] bg-[#101013] px-[18px] pt-[18px] pb-4 transition-[background-color,border-color] duration-200 hover:border-white/[0.07] hover:bg-[#14141a]"
      style={
        {
          ['--habit-color' as string]: habit.color,
          animationDelay: `${Math.min(index, 10) * 50}ms`,
        } as React.CSSProperties
      }
    >
      <header className="mb-4 flex items-center gap-3">
        <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.04] text-[22px] leading-none">
          {habit.icon ?? '·'}
        </div>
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
          data-done={isDoneToday ? 'true' : 'false'}
          aria-label={isDoneToday ? 'Mark as not done today' : 'Mark as done today'}
          className="flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-white/30 transition-[background-color,color,border-color,transform,filter] duration-200 hover:border-white/[0.11] hover:bg-white/[0.07] hover:text-white/55 active:scale-[0.94] data-[done=true]:border-transparent data-[done=true]:bg-[var(--habit-color)] data-[done=true]:text-white data-[done=true]:hover:bg-[var(--habit-color)] data-[done=true]:hover:brightness-110"
        >
          <Check size={18} strokeWidth={3} />
        </button>
      </header>
      <ContributionGrid habitId={habit.id} />
    </article>
  );
}
