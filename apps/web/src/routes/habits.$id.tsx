import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ContributionGrid } from '../components/contribution-grid';
import { EditHabitForm } from '../components/edit-habit-form';
import { IconChip } from '../components/icon-chip';
import { MonthlyChart } from '../components/monthly-chart';
import { StatCard } from '../components/stat-card';
import { computeLongestStreak, computeStreak } from '../lib/habit-stats';
import { completionsQuery, habitQuery } from '../lib/queries';
import { CARD_CLASSES, MONO_LABEL_CLASSES } from '../lib/ui';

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
    <div style={{ ['--habit-color' as string]: habit.color } as React.CSSProperties}>
      <header className="sticky top-0 z-30 bg-[#0a0908]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] w-full max-w-[1000px] items-baseline justify-between gap-6 px-6">
          <Link
            to="/"
            className="font-serif text-[22px] leading-none italic text-[#615c52] transition-colors hover:text-[#f4efe2]"
          >
            ← habit<span className="text-violet-400">world</span>
          </Link>
          <span className={`hidden sm:inline ${MONO_LABEL_CLASSES}`}>habit · detail</span>
        </div>
        <div className="mx-auto h-px max-w-[1000px] bg-gradient-to-r from-transparent via-[#1c1a16] to-transparent" />
      </header>

      <main className="mx-auto w-full max-w-[1000px] px-6 pt-10 pb-24">
        <section className="animate-rise-in mb-10">
          <div className="mb-[14px]">
            <IconChip icon={habit.icon} size="lg" />
          </div>
          <h1 className="max-w-[760px] font-serif text-[56px] leading-[0.96] italic text-[#f4efe2] tracking-[-0.01em] sm:text-[72px]">
            {habit.name}
          </h1>
          <div className="mt-[16px] h-[2px] w-[48px]" style={{ background: habit.color }} />
          {habit.description && (
            <p className={`mt-[16px] ${MONO_LABEL_CLASSES} text-[#8a8578]`}>{habit.description}</p>
          )}
        </section>

        <section
          className={`${CARD_CLASSES} animate-rise-in px-[18px] pt-[16px] pb-[18px]`}
          style={{ animationDelay: '60ms' }}
        >
          <div className="mb-[14px] flex items-baseline justify-between">
            <h3 className={MONO_LABEL_CLASSES}>last 52 weeks</h3>
            <span className={`${MONO_LABEL_CLASSES} text-[#4d4a42]`}>tap to toggle</span>
          </div>
          <ContributionGrid habitId={habit.id} weeks={52} interactive />
        </section>

        <section
          className="animate-rise-in mt-[12px] grid grid-cols-1 gap-[12px] sm:grid-cols-3"
          style={{ animationDelay: '120ms' }}
        >
          <StatCard label="current streak" value={currentStreak} unit="days" />
          <StatCard label="longest streak" value={longestStreak} unit="days" />
          <StatCard label="total" value={total} unit="days" />
        </section>

        <section
          className={`${CARD_CLASSES} animate-rise-in mt-[12px] px-[18px] pt-[16px] pb-[18px]`}
          style={{ animationDelay: '180ms' }}
        >
          <h3 className={`mb-[22px] ${MONO_LABEL_CLASSES}`}>completions / month</h3>
          <MonthlyChart dates={dates} color={habit.color} />
        </section>

        <section
          className={`${CARD_CLASSES} animate-rise-in mt-[12px] px-[18px] pt-[16px] pb-[18px]`}
          style={{ animationDelay: '240ms' }}
        >
          <h3 className={`mb-[16px] ${MONO_LABEL_CLASSES}`}>settings</h3>
          <EditHabitForm habit={habit} />
        </section>
      </main>
    </div>
  );
}
