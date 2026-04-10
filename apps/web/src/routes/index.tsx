import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { AppHeader } from '../components/AppHeader';
import { HabitCard } from '../components/HabitCard';
import { completionsQuery, habitsQuery } from '../lib/queries';

export const Route = createFileRoute('/')({
  component: HabitsPage,
  loader: async ({ context }) => {
    const habits = await context.queryClient.ensureQueryData(habitsQuery());
    await Promise.all(
      habits.map((h) => context.queryClient.ensureQueryData(completionsQuery(h.id))),
    );
  },
});

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Night owl';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good night';
};

function HabitsPage() {
  const { data: habits, isPending } = useQuery(habitsQuery());
  const active = habits?.filter((h) => !h.archivedAt) ?? [];

  return (
    <>
      <AppHeader />
      <main className="page-wrap pb-28 pt-16">
        <section className="rise-in mb-12 max-w-3xl">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
            {greeting()}
          </p>
          <h1 className="text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em] text-zinc-50 sm:text-[64px]">
            Small steps,
            <br />
            <span className="wordmark-grad">big worlds.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-zinc-500">
            A calm place to build habits. Track them with a visual grid, or let your AI
            log them for you through MCP.
          </p>
        </section>

        {isPending && (
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="shimmer rise-in h-[260px] rounded-[18px]"
                style={{ animationDelay: `${i * 60}ms` }}
              />
            ))}
          </div>
        )}

        {!isPending && active.length === 0 && (
          <div className="habit-card rise-in text-center text-[14px] text-zinc-500">
            No habits yet. Hit{' '}
            <kbd className="mx-1 rounded bg-white/10 px-1.5 py-0.5 text-[11px] text-zinc-300">
              + New habit
            </kbd>{' '}
            to start your first one.
          </div>
        )}

        {!isPending && active.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {active.map((habit, i) => (
              <HabitCard key={habit.id} habit={habit} index={i} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
