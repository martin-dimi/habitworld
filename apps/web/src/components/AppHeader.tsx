import { Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { CreateHabitForm } from './CreateHabitForm';

const dateLabel = () =>
  new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

export function AppHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[rgba(7,7,9,0.72)] backdrop-blur-xl">
      <div className="page-wrap flex h-16 items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-violet-400 via-fuchsia-400 to-amber-300 text-zinc-950"
            style={{ boxShadow: '0 0 24px rgba(139, 92, 246, 0.5)' }}
          >
            <Sparkles size={15} strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-bold tracking-tight text-zinc-50">
            habitworld
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <span className="hidden text-[12.5px] text-zinc-500 sm:inline">
            {dateLabel()}
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="nav-pill"
            aria-expanded={open}
          >
            <Plus size={13} strokeWidth={2.5} />
            <span>New habit</span>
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
