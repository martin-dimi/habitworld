import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Habit } from '@habitworld/shared';
import { api } from '../lib/api';

const DAYS = 84;

function lastNDays(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const day = new Date(d);
    day.setDate(d.getDate() - i);
    out.push(day.toISOString().slice(0, 10));
  }
  return out;
}

export function HabitGrid({ habit }: { habit: Habit }) {
  const qc = useQueryClient();
  const { data: completions } = useQuery({
    queryKey: ['completions', habit.id],
    queryFn: () => api.listCompletions(habit.id),
  });

  const toggle = useMutation({
    mutationFn: (date: string) => api.toggleCompletion(habit.id, date),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['completions', habit.id] }),
  });

  const done = new Set(completions?.map((c) => c.date) ?? []);
  const days = lastNDays(DAYS);

  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--sea-ink)]">{habit.name}</h2>
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ background: habit.color }}
        />
      </header>
      <div className="grid grid-flow-col grid-rows-7 gap-[3px]">
        {days.map((date) => {
          const isDone = done.has(date);
          return (
            <button
              type="button"
              key={date}
              title={date}
              onClick={() => toggle.mutate(date)}
              className="h-3 w-3 rounded-[3px] transition hover:scale-125"
              style={{
                background: isDone ? habit.color : 'rgba(148, 163, 184, 0.2)',
              }}
            />
          );
        })}
      </div>
    </article>
  );
}
