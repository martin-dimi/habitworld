import { Link } from '@tanstack/react-router';
import { getWelcomeMessage } from '../lib/welcomes';
import { Kicker } from './ui/kicker';

const dayOfYear = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000);
};

const totalDays = () => {
  const y = new Date().getFullYear();
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
};

const shortDate = () =>
  new Date()
    .toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    .toLowerCase();

export function AppHeader() {
  const message = getWelcomeMessage();

  return (
    <header className="mx-auto w-full max-w-[1200px] px-6 pt-10 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4">
          <Link
            to="/"
            aria-label="HabitWorld home"
            className="font-serif text-2xl italic leading-none tracking-[-0.01em] text-foreground transition-colors hover:text-white sm:text-3xl"
          >
            habit<span className="text-violet-400">world</span>
          </Link>
          <Kicker>
            {shortDate()} · day {dayOfYear()} / {totalDays()}
          </Kicker>
        </div>

        <p className="font-serif text-xl leading-tight italic text-ink-muted sm:text-2xl">
          {message}
        </p>
      </div>
    </header>
  );
}
