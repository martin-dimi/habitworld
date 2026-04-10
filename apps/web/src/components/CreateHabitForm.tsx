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

const FIELD =
  'h-11 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3.5 text-[14px] text-zinc-50 placeholder:text-zinc-600 outline-none transition-[background-color,border-color] duration-200 focus:border-white/[0.22] focus:bg-white/[0.04]';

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
      className="animate-rise-in flex flex-col gap-3 rounded-[22px] border border-white/[0.04] bg-[#101013] px-[18px] py-[18px]"
    >
      <div className="grid grid-cols-[auto_1fr] gap-3">
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          placeholder="🌱"
          maxLength={2}
          className={`${FIELD} !w-11 !px-0 text-center text-xl`}
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New habit..."
          autoFocus
          className={FIELD}
        />
      </div>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className={`${FIELD} !h-10 !text-[13px]`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Pick color ${c}`}
              className="h-6 w-6 cursor-pointer rounded-full transition-[outline,box-shadow]"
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
            className="cursor-pointer rounded-full px-4 py-2 text-[12px] font-medium text-zinc-500 transition-colors hover:text-zinc-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || create.isPending}
            className="cursor-pointer rounded-full px-4 py-2 text-[12px] font-semibold text-zinc-950 transition disabled:cursor-not-allowed disabled:opacity-40"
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
