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

function HabitsPage() {
  const { data: habits } = useQuery(habitsQuery());
  const active = habits?.filter((h) => !h.archivedAt) ?? [];

  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-[1200px] px-6 pt-8 pb-24">
        {active.length === 0 ? (
          <div className="animate-rise-in rounded-[14px] border border-[#1a1814] bg-[#111110] px-6 py-14 text-center font-mono text-[10px] tracking-[0.14em] text-[#615c52] uppercase">
            No habits yet. Press + to begin.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[10px] lg:grid-cols-2">
            {active.map((habit, i) => (
              <HabitCard key={habit.id} habit={habit} index={i} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
