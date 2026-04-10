import type { Habit } from '@habitworld/shared';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { todayIso } from '../lib/date';
import { computeStreak } from '../lib/habit-stats';
import { completionsQuery } from '../lib/queries';
import { useToggleCompletion } from '../lib/use-toggle-completion';
import { ContributionGrid } from './contribution-grid';
import { IconChip } from './icon-chip';
import { Button } from './ui/button';
import { Card } from './ui/card';

type Props = { habit: Habit; index: number };

export function HabitCard({ habit, index }: Props) {
  const { data: completions } = useQuery(completionsQuery(habit.id));
  const toggle = useToggleCompletion(habit.id);

  const today = todayIso();
  const done = new Set(completions?.map((c) => c.date) ?? []);
  const isDoneToday = done.has(today);
  const streak = computeStreak(done);
  const total = done.size;

  return (
    <Card
      className="group animate-rise-in relative px-3.5 pt-3 pb-3 transition-colors duration-200 hover:border-accent"
      style={
        {
          ['--habit-color' as string]: habit.color,
          animationDelay: `${Math.min(index, 10) * 55}ms`,
        } as React.CSSProperties
      }
    >
      <Link
        to="/habits/$id"
        params={{ id: habit.id }}
        aria-label={`View ${habit.name}`}
        className="absolute inset-0 z-10 rounded-xl"
      />

      <header className="mb-2.5 flex items-center gap-2.5">
        <IconChip icon={habit.icon} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
            {habit.name}
          </h2>
          <p className="mt-0.5 truncate font-mono text-[9.5px] tracking-[0.08em] text-ink-subtle uppercase">
            {streak > 0 ? `${streak}d streak` : 'no streak'}
            <span className="mx-1.5 text-ink-ghost">·</span>
            {total} total
            {habit.description && (
              <>
                <span className="mx-1.5 text-ink-ghost">·</span>
                <span className="normal-case tracking-normal text-ink-subtle">
                  {habit.description}
                </span>
              </>
            )}
          </p>
        </div>
        <Button
          variant="icon"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            toggle.mutate(today);
          }}
          data-done={isDoneToday ? 'true' : 'false'}
          aria-label={isDoneToday ? 'Mark as not done today' : 'Mark as done today'}
          className="relative z-20 data-[done=true]:border-transparent data-[done=true]:bg-[var(--habit-color)] data-[done=true]:text-black data-[done=true]:hover:brightness-110"
        >
          <Check size={14} strokeWidth={3} />
        </Button>
      </header>
      <ContributionGrid habitId={habit.id} weeks={45} interactive={false} />
    </Card>
  );
}
