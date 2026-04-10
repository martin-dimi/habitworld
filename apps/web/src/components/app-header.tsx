import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CreateHabitForm } from './create-habit-form';

const dayOfYear = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000);
};

const totalDays = () => {
  const y = new Date().getFullYear();
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
};

export function AppHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#0a0908]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1200px] items-baseline justify-between gap-6 px-6">
        <div className="flex items-baseline gap-5">
          <h1 className="font-serif text-[30px] leading-none italic text-[#f4efe2]">
            habit<span className="text-violet-400">world</span>
          </h1>
          <span className="hidden font-mono text-[10px] tracking-[0.14em] text-[#4d4a42] uppercase md:inline">
            a calendar for becoming
          </span>
        </div>

        <div className="flex items-center gap-5">
          <span className="hidden font-mono text-[10px] tracking-[0.14em] text-[#8a8578] uppercase sm:inline">
            day {dayOfYear()} / {totalDays()}
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="New habit"
            aria-expanded={open}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#1f1d18] bg-[#111110] text-[#8a8578] transition-colors duration-200 hover:border-[#2d2a23] hover:bg-[#1a1814] hover:text-[#f4efe2]"
          >
            <Plus size={14} strokeWidth={2} />
          </button>
        </div>
      </div>
      <div className="mx-auto h-px max-w-[1200px] bg-gradient-to-r from-transparent via-[#1c1a16] to-transparent" />
      {open && (
        <div className="mx-auto w-full max-w-[1200px] px-6 pt-5 pb-4">
          <CreateHabitForm onDone={() => setOpen(false)} />
        </div>
      )}
    </header>
  );
}
