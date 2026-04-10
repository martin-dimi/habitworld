import { Link } from '@tanstack/react-router';
import { getWelcomeMessage } from '../lib/welcomes';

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
  const doy = dayOfYear();
  const message = getWelcomeMessage(doy);

  return (
    <header className="mx-auto w-full max-w-[1200px] px-6 pt-16 pb-12">
      <div className="flex flex-col items-start gap-10 sm:flex-row sm:items-end sm:justify-between sm:gap-16">
        <div>
          <Link
            to="/"
            aria-label="HabitWorld home"
            className="block font-serif text-[60px] leading-[0.88] italic tracking-[-0.01em] text-[#f4efe2] transition-colors hover:text-white sm:text-[76px]"
          >
            habit<span className="text-violet-400">world</span>
          </Link>
          <p className="mt-5 font-mono text-[10px] tracking-[0.14em] text-[#615c52] uppercase">
            {shortDate()} · day {doy} / {totalDays()}
          </p>
        </div>

        <blockquote className="max-w-[340px] sm:text-right">
          <p className="font-serif text-[22px] leading-[1.25] italic text-[#a8a195] sm:text-[24px]">
            “{message}”
          </p>
        </blockquote>
      </div>
    </header>
  );
}
