import type { Habit } from '@habitworld/shared';
import { useQuery } from '@tanstack/react-query';
import { Flame } from 'lucide-react';
import { api } from '../lib/api';
import { completionsInLastNDays, computeStreak, doneToday } from '../lib/habit-stats';
import { ContributionGrid } from './ContributionGrid';

type Props = { habit: Habit; index: number };

export function HabitCard({ habit, index }: Props) {
  const { data: completions } = useQuery({
    queryKey: ['completions', habit.id],
    queryFn: () => api.listCompletions(habit.id),
  });

  const dates = new Set(completions?.map((c) => c.date) ?? []);
  const streak = computeStreak(dates);
  const last30 = completionsInLastNDays(dates, 30);
  const pct = Math.round((last30 / 30) * 100);
  const todayDone = doneToday(dates);

  return (
    <article
      className="habit-card rise-in"
      style={
        {
          ['--habit-color' as string]: habit.color,
          animationDelay: `${Math.min(index, 10) * 60}ms`,
        } as React.CSSProperties
      }
    >
      <header className="relative z-10 mb-5 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {habit.icon && (
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[22px] leading-none"
              style={{
                background: `color-mix(in oklab, ${habit.color} 14%, transparent)`,
                border: `1px solid color-mix(in oklab, ${habit.color} 32%, transparent)`,
                boxShadow: `0 0 24px color-mix(in oklab, ${habit.color} 18%, transparent)`,
              }}
            >
              {habit.icon}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-semibold leading-tight text-zinc-50">
              {habit.name}
            </h2>
            {habit.description && (
              <p className="mt-1 line-clamp-1 text-[13px] text-zinc-500">
                {habit.description}
              </p>
            )}
          </div>
        </div>

        {streak > 0 && (
          <div
            className="flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums"
            style={{
              background: `color-mix(in oklab, ${habit.color} 12%, transparent)`,
              borderColor: `color-mix(in oklab, ${habit.color} 30%, transparent)`,
              color: habit.color,
            }}
          >
            <Flame size={11} strokeWidth={2.5} />
            <span>{streak}</span>
          </div>
        )}
      </header>

      <ContributionGrid habitId={habit.id} color={habit.color} />

      <footer className="relative z-10 mt-5 flex items-center justify-between border-t border-white/[0.05] pt-4">
        <div className="flex items-baseline gap-1.5 text-[12px]">
          <span className="font-semibold tabular-nums text-zinc-200">{last30}</span>
          <span className="text-zinc-600">/ 30 days</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-1 w-14 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                background: habit.color,
                boxShadow: `0 0 8px ${habit.color}80`,
              }}
            />
          </div>
          <span className="w-9 text-right text-[12px] font-medium tabular-nums text-zinc-400">
            {pct}%
          </span>
        </div>
      </footer>

      {todayDone && (
        <div
          className="pointer-events-none absolute right-4 top-4 z-10 h-1.5 w-1.5 rounded-full"
          style={{ background: habit.color, boxShadow: `0 0 10px ${habit.color}` }}
          aria-hidden
        />
      )}
    </article>
  );
}
