import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../lib/api';

const COLORS = [
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#8b5cf6',
  '#3b82f6',
  '#06b6d4',
  '#14b8a6',
  '#22c55e',
];

const FIELD =
  'h-10 rounded-[9px] border border-[#1f1d18] bg-[#0d0c0b] px-[12px] text-[13px] text-[#f4efe2] placeholder:text-[#4d4a42] outline-none transition-colors duration-200 focus:border-[#3a3630] focus:bg-[#15130f]';

type Props = { onDone: () => void };

export function CreateHabitForm({ onDone }: Props) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>(COLORS[3]!);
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
      className="animate-rise-in flex flex-col gap-[10px] rounded-[14px] border border-[#1a1814] bg-[#111110] p-[14px]"
    >
      <div className="flex items-center gap-[10px]">
        <span className="font-mono text-[10px] tracking-[0.14em] text-[#4d4a42] uppercase">
          new habit
        </span>
        <div className="h-px flex-1 bg-[#1c1a16]" />
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-[8px]">
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          placeholder="🌱"
          maxLength={2}
          className={`${FIELD} !w-10 !px-0 text-center text-lg`}
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="What do you want to become?"
          autoFocus
          className={FIELD}
        />
      </div>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className={`${FIELD} !h-9 !text-[12px]`}
      />
      <div className="mt-[2px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-[7px]">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Pick color ${c}`}
              className="h-[18px] w-[18px] cursor-pointer rounded-full transition-all"
              style={{
                background: c,
                outline: color === c ? '1.5px solid #f4efe2' : '1.5px solid transparent',
                outlineOffset: 2,
              }}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onDone}
            className="cursor-pointer font-mono text-[10px] tracking-[0.14em] text-[#615c52] uppercase transition-colors hover:text-[#a8a195]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!name.trim() || create.isPending}
            className="cursor-pointer rounded-full px-[14px] py-[7px] font-mono text-[10px] font-medium tracking-[0.14em] text-black uppercase transition-all disabled:cursor-not-allowed disabled:opacity-40"
            style={{ background: color }}
          >
            {create.isPending ? 'Creating' : 'Create'}
          </button>
        </div>
      </div>
    </form>
  );
}
