import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { CreateHabitForm } from '../components/create-habit-form';
import { HabitCard } from '../components/habit-card';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Kicker } from '../components/ui/kicker';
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
  const [creating, setCreating] = useState(false);
  const active = habits?.filter((h) => !h.archivedAt) ?? [];

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 pb-24">
      <div className="mb-3 flex items-center justify-end">
        <Button variant="ghost" onClick={() => setCreating((v) => !v)} aria-expanded={creating}>
          {creating ? '× cancel' : '+ new habit'}
        </Button>
      </div>

      {creating && (
        <div className="mb-3">
          <CreateHabitForm onDone={() => setCreating(false)} />
        </div>
      )}

      {active.length === 0 ? (
        <Card className="animate-rise-in px-6 py-14 text-center">
          <Kicker>no habits yet. press + new habit to begin.</Kicker>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {active.map((habit, i) => (
            <HabitCard key={habit.id} habit={habit} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}
