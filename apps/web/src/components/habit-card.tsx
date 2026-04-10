import type { Habit } from '@habitworld/shared';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { todayIso } from '../lib/date';
import { computeStreak } from '../lib/habit-stats';
import { completionsQuery } from '../lib/queries';
import { CARD_CLASSES, CARD_HOVER_CLASSES } from '../lib/ui';
import { useToggleCompletion } from '../lib/use-toggle-completion';
import { ContributionGrid } from './contribution-grid';
import { IconChip } from './icon-chip';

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
    <article
      className={`${CARD_CLASSES} ${CARD_HOVER_CLASSES} group animate-rise-in relative px-[14px] pt-[12px] pb-[12px]`}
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
        className="absolute inset-0 z-10 rounded-[14px]"
      />

      <header className="mb-[10px] flex items-center gap-[10px]">
        <IconChip icon={habit.icon} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[14px] font-semibold leading-tight tracking-tight text-[#f4efe2]">
            {habit.name}
          </h2>
          <p className="mt-[3px] truncate font-mono text-[9.5px] tracking-[0.08em] text-[#615c52] uppercase">
            {streak > 0 ? `${streak}d streak` : 'no streak'}
            <span className="mx-[6px] text-[#3d3a32]">·</span>
            {total} total
            {habit.description && (
              <>
                <span className="mx-[6px] text-[#3d3a32]">·</span>
                <span className="normal-case tracking-normal text-[#615c52]">
                  {habit.description}
                </span>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            toggle.mutate(today);
          }}
          data-done={isDoneToday ? 'true' : 'false'}
          aria-label={isDoneToday ? 'Mark as not done today' : 'Mark as done today'}
          className="relative z-20 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-[#1f1d18] bg-transparent text-[#3d3a32] transition-all duration-200 hover:border-[#2d2a23] hover:text-[#8a8578] active:scale-95 data-[done=true]:border-transparent data-[done=true]:bg-[var(--habit-color)] data-[done=true]:text-black data-[done=true]:hover:brightness-110"
        >
          <Check size={14} strokeWidth={3} />
        </button>
      </header>
      <ContributionGrid habitId={habit.id} weeks={45} interactive={false} />
    </article>
  );
}
