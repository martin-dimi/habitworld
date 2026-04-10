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
      <main className="page-wrap pb-24 pt-10">
        {active.length === 0 ? (
          <div className="habit-card rise-in text-center text-[13px] text-zinc-500">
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
