import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ContributionGrid } from '../components/ContributionGrid';
import { EditHabitForm } from '../components/EditHabitForm';
import { MonthlyChart } from '../components/MonthlyChart';
import { StatCard } from '../components/StatCard';
import {
  computeLongestStreak,
  computeStreak,
} from '../lib/habit-stats';
import { completionsQuery, habitQuery } from '../lib/queries';

export const Route = createFileRoute('/habits/$id')({
  component: HabitDetailPage,
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(habitQuery(params.id)),
      context.queryClient.ensureQueryData(completionsQuery(params.id)),
    ]);
  },
});

function HabitDetailPage() {
  const { id } = Route.useParams();
  const { data: habit } = useQuery(habitQuery(id));
  const { data: completions } = useQuery(completionsQuery(id));

  if (!habit) return null;

  const dates = new Set(completions?.map((c) => c.date) ?? []);
  const currentStreak = computeStreak(dates);
  const longestStreak = computeLongestStreak(dates);
  const total = dates.size;

  return (
    <div
      style={{ ['--habit-color' as string]: habit.color } as React.CSSProperties}
    >
      <header className="sticky top-0 z-30 bg-[#0a0908]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] w-full max-w-[1000px] items-baseline justify-between gap-6 px-6">
          <Link
            to="/"
            className="font-serif text-[22px] leading-none italic text-[#615c52] transition-colors hover:text-[#f4efe2]"
          >
            ← habit<span className="text-violet-400">world</span>
          </Link>
          <span className="hidden font-mono text-[10px] tracking-[0.14em] text-[#8a8578] uppercase sm:inline">
            habit · detail
          </span>
        </div>
        <div className="mx-auto h-px max-w-[1000px] bg-gradient-to-r from-transparent via-[#1c1a16] to-transparent" />
      </header>

      <main className="mx-auto w-full max-w-[1000px] px-6 pt-10 pb-24">
        <section className="animate-rise-in mb-10">
          <div className="mb-[14px] flex h-[44px] w-[44px] items-center justify-center rounded-[10px] border border-[#1f1d18] bg-[#111110] text-[22px] leading-none">
            {habit.icon ?? '·'}
          </div>
          <h1 className="max-w-[760px] font-serif text-[56px] leading-[0.96] italic text-[#f4efe2] tracking-[-0.01em] sm:text-[72px]">
            {habit.name}
          </h1>
          <div
            className="mt-[16px] h-[2px] w-[48px]"
            style={{ background: habit.color }}
          />
          {habit.description && (
            <p className="mt-[16px] font-mono text-[11px] tracking-[0.14em] text-[#8a8578] uppercase">
              {habit.description}
            </p>
          )}
        </section>

        <section
          className="animate-rise-in rounded-[14px] border border-[#1a1814] bg-[#111110] px-[18px] pt-[16px] pb-[18px]"
          style={{ animationDelay: '60ms' }}
        >
          <div className="mb-[14px] flex items-baseline justify-between">
            <h3 className="font-mono text-[10px] tracking-[0.14em] text-[#615c52] uppercase">
              last 52 weeks
            </h3>
            <span className="font-mono text-[10px] tracking-[0.14em] text-[#4d4a42] uppercase">
              tap to toggle
            </span>
          </div>
          <ContributionGrid habitId={habit.id} weeks={52} interactive />
        </section>

        <section
          className="animate-rise-in mt-[10px] grid grid-cols-1 gap-[10px] sm:grid-cols-3"
          style={{ animationDelay: '120ms' }}
        >
          <StatCard label="current streak" value={currentStreak} unit="days" />
          <StatCard label="longest streak" value={longestStreak} unit="days" />
          <StatCard label="total" value={total} unit="days" />
        </section>

        <section
          className="animate-rise-in mt-[10px] rounded-[14px] border border-[#1a1814] bg-[#111110] px-[18px] pt-[16px] pb-[18px]"
          style={{ animationDelay: '180ms' }}
        >
          <h3 className="mb-[22px] font-mono text-[10px] tracking-[0.14em] text-[#615c52] uppercase">
            completions / month
          </h3>
          <MonthlyChart dates={dates} color={habit.color} />
        </section>

        <section
          className="animate-rise-in mt-[10px] rounded-[14px] border border-[#1a1814] bg-[#111110] px-[18px] pt-[16px] pb-[18px]"
          style={{ animationDelay: '240ms' }}
        >
          <h3 className="mb-[16px] font-mono text-[10px] tracking-[0.14em] text-[#615c52] uppercase">
            settings
          </h3>
          <EditHabitForm habit={habit} />
        </section>
      </main>
    </div>
  );
}
