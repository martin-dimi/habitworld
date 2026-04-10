import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CreateHabitForm } from './CreateHabitForm';

const dateLabel = () =>
  new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

export function AppHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.04] bg-black/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-5">
        <span className="text-[17px] font-bold tracking-tight">
          <span className="text-white">habit</span>
          <span className="text-violet-400">world</span>
        </span>

        <div className="flex items-center gap-3">
          <span className="hidden text-[12.5px] text-zinc-500 sm:inline">
            {dateLabel()}
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="New habit"
            aria-expanded={open}
            className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-zinc-300 transition-[background-color,color,border-color] duration-200 hover:border-white/[0.14] hover:bg-white/[0.09] hover:text-white"
          >
            <Plus size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>
      {open && (
        <div className="mx-auto w-full max-w-[1200px] px-5 pb-5">
          <CreateHabitForm onDone={() => setOpen(false)} />
        </div>
      )}
    </header>
  );
}
