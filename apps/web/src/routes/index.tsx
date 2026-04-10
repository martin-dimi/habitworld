import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { CreateHabitForm } from '../components/create-habit-form';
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
  const [creating, setCreating] = useState(false);
  const active = habits?.filter((h) => !h.archivedAt) ?? [];

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pb-24">
      <div className="mb-[12px] flex items-center justify-end">
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          aria-expanded={creating}
          className={`cursor-pointer ${MONO_LABEL_CLASSES} transition-colors hover:text-[#f4efe2]`}
        >
          {creating ? '× cancel' : '+ new habit'}
        </button>
      </div>

      {creating && (
        <div className="mb-[12px]">
          <CreateHabitForm onDone={() => setCreating(false)} />
        </div>
      )}

      {active.length === 0 ? (
        <div
          className={`${CARD_CLASSES} ${MONO_LABEL_CLASSES} animate-rise-in px-6 py-14 text-center`}
        >
          No habits yet. Press + new habit to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[12px] lg:grid-cols-2">
          {active.map((habit, i) => (
            <HabitCard key={habit.id} habit={habit} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}
