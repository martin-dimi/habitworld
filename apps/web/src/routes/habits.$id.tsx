import { useQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ContributionGrid } from '../components/contribution-grid';
import { EditHabitForm } from '../components/edit-habit-form';
import { IconChip } from '../components/icon-chip';
import { MonthlyChart } from '../components/monthly-chart';
import { StatCard } from '../components/stat-card';
import { Card } from '../components/ui/card';
import { Kicker } from '../components/ui/kicker';
import { computeLongestStreak, computeStreak } from '../lib/habit-stats';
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
    <main
      className="mx-auto w-full max-w-[1000px] px-6 pb-24"
      style={{ ['--habit-color' as string]: habit.color } as React.CSSProperties}
    >
      <Link
        to="/"
        className="mb-8 inline-block font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase transition-colors hover:text-foreground"
      >
        ← all habits
      </Link>

      <section className="animate-rise-in mb-10">
        <div className="mb-3.5">
          <IconChip icon={habit.icon} size="lg" />
        </div>
        <h1 className="max-w-[760px] font-serif text-[56px] leading-[0.96] italic tracking-[-0.01em] text-foreground sm:text-7xl">
          {habit.name}
        </h1>
        <div className="mt-4 h-0.5 w-12" style={{ background: habit.color }} />
        {habit.description && (
          <p className="mt-4 font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
            {habit.description}
          </p>
        )}
      </section>

      <Card className="animate-rise-in p-5" style={{ animationDelay: '60ms' }}>
        <div className="mb-3.5 flex items-baseline justify-between">
          <Kicker as="h3">last 52 weeks</Kicker>
          <Kicker className="text-ink-faint">tap to toggle</Kicker>
        </div>
        <ContributionGrid habitId={habit.id} weeks={52} interactive />
      </Card>

      <section
        className="animate-rise-in mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
        style={{ animationDelay: '120ms' }}
      >
        <StatCard label="current streak" value={currentStreak} unit="days" />
        <StatCard label="longest streak" value={longestStreak} unit="days" />
        <StatCard label="total" value={total} unit="days" />
      </section>

      <Card className="animate-rise-in mt-3 p-5" style={{ animationDelay: '180ms' }}>
        <Kicker as="h3" className="mb-5 block">
          completions / month
        </Kicker>
        <MonthlyChart dates={dates} color={habit.color} />
      </Card>

      <Card className="animate-rise-in mt-3 p-5" style={{ animationDelay: '240ms' }}>
        <Kicker as="h3" className="mb-4 block">
          settings
        </Kicker>
        <EditHabitForm habit={habit} />
      </Card>
    </main>
  );
}
