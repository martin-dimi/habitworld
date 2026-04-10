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
      <div className="page-wrap flex h-16 items-center justify-between">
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
            className="nav-btn"
            aria-label="New habit"
            aria-expanded={open}
          >
            <Plus size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>
      {open && (
        <div className="page-wrap pb-5">
          <CreateHabitForm onDone={() => setOpen(false)} />
        </div>
      )}
    </header>
  );
}
