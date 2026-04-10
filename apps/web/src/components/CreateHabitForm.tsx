import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../lib/api';

const COLORS = [
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
  '#f59e0b',
];

type Props = { onDone: () => void };

export function CreateHabitForm({ onDone }: Props) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>(COLORS[4]!);
  const [icon, setIcon] = useState('');

  const create = useMutation({
    mutationFn: () =>
      api.createHabit({
        name: name.trim(),
        description: description.trim() || undefined,
        color,
        icon: icon.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] });
      onDone();
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) create.mutate();
      }}
      className="habit-card rise-in flex flex-col gap-3"
      style={{ ['--habit-color' as string]: color } as React.CSSProperties}
    >
      <div className="relative z-10 grid grid-cols-[auto_1fr] gap-3">
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          placeholder="🌱"
          maxLength={2}
          className="field !w-11 !px-0 text-center text-xl"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit..."
          autoFocus
          className="field flex-1"
        />
      </div>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="field relative z-10 !h-10 !text-[13px]"
      />
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Pick color ${c}`}
              className="relative h-6 w-6 rounded-full transition"
              style={{
                background: c,
                outline: color === c ? '2px solid #fff' : '2px solid transparent',
                outlineOffset: 2,
                boxShadow: color === c ? `0 0 16px ${c}a0` : 'none',
              }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDone}
            className="rounded-full px-4 py-2 text-[12px] font-medium text-zinc-500 transition hover:text-zinc-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || create.isPending}
            className="rounded-full px-4 py-2 text-[12px] font-semibold text-zinc-950 transition disabled:cursor-not-allowed disabled:opacity-40"
            style={{
              background: color,
              boxShadow: `0 0 24px ${color}60, 0 2px 8px rgba(0,0,0,0.4)`,
            }}
          >
            {create.isPending ? 'Creating…' : 'Create habit'}
          </button>
        </div>
      </div>
    </form>
  );
}
