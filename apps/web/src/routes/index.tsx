import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { AppHeader } from '../components/app-header';
import { HabitCard } from '../components/habit-card';
import { completionsQuery, habitsQuery } from '../lib/queries';
import { CARD_CLASSES, MONO_LABEL_CLASSES } from '../lib/ui';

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
          <div
            className={`${CARD_CLASSES} ${MONO_LABEL_CLASSES} animate-rise-in px-6 py-14 text-center`}
          >
            No habits yet. Press + to begin.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-[12px] lg:grid-cols-2">
            {active.map((habit, i) => (
              <HabitCard key={habit.id} habit={habit} index={i} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
