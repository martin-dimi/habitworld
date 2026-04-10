import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { HabitGrid } from '../components/HabitGrid';
import { api } from '../lib/api';

export const Route = createFileRoute('/')({ component: HabitsPage });

function HabitsPage() {
  const { data: habits, isPending, error } = useQuery({
    queryKey: ['habits'],
    queryFn: api.listHabits,
  });

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      <section className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <p className="island-kicker mb-3">HabitWorld</p>
        <h1 className="display-title mb-5 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-[var(--sea-ink)] sm:text-6xl">
          Build your habits, one day at a time.
        </h1>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)] sm:text-lg">
          Track daily habits with a visual grid. Your AI can log them for you via MCP.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isPending && <p className="text-sm opacity-60">Loading habits...</p>}
        {error && <p className="text-sm text-red-500">Failed to load habits.</p>}
        {habits?.length === 0 && (
          <p className="text-sm opacity-60">
            No habits yet. Create one via the API or ask Claude through MCP.
          </p>
        )}
        {habits?.map((habit) => (
          <HabitGrid key={habit.id} habit={habit} />
        ))}
      </section>
    </main>
  );
}
