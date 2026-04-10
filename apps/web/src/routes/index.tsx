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
      <main className="mx-auto w-full max-w-[1200px] px-5 pt-10 pb-24">
        {active.length === 0 ? (
          <div className="animate-rise-in rounded-[22px] border border-white/[0.04] bg-[#101013] px-6 py-10 text-center text-[13px] text-zinc-500">
            No habits yet. Tap the + button to create one.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {active.map((habit, i) => (
              <HabitCard key={habit.id} habit={habit} index={i} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
