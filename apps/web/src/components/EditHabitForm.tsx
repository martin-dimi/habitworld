import type { Habit } from '@habitworld/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { HABIT_COLORS } from '../lib/colors';

const FIELD =
  'h-10 rounded-[9px] border border-[#1f1d18] bg-[#0d0c0b] px-[12px] text-[13px] text-[#f4efe2] placeholder:text-[#4d4a42] outline-none transition-colors duration-200 focus:border-[#3a3630] focus:bg-[#15130f]';

type Props = { habit: Habit };

export function EditHabitForm({ habit }: Props) {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState(habit.name);
  const [description, setDescription] = useState(habit.description ?? '');
  const [color, setColor] = useState(habit.color);
  const [icon, setIcon] = useState(habit.icon ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setName(habit.name);
    setDescription(habit.description ?? '');
    setColor(habit.color);
    setIcon(habit.icon ?? '');
  }, [habit]);

  const update = useMutation({
    mutationFn: () =>
      api.updateHabit(habit.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        color,
        icon: icon.trim() || undefined,
      }),
    onSuccess: (updated) => {
      qc.setQueryData(['habit', habit.id], updated);
      qc.invalidateQueries({ queryKey: ['habits'] });
    },
  });

  const remove = useMutation({
    mutationFn: () => api.deleteHabit(habit.id),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ['habit', habit.id] });
      qc.removeQueries({ queryKey: ['completions', habit.id] });
      qc.invalidateQueries({ queryKey: ['habits'] });
      navigate({ to: '/' });
    },
  });

  const changed =
    name.trim() !== habit.name ||
    description.trim() !== (habit.description ?? '') ||
    color !== habit.color ||
    (icon.trim() || null) !== habit.icon;

  return (
    <div className="flex flex-col gap-[12px]">
      <div className="grid grid-cols-[auto_1fr] gap-[8px]">
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          maxLength={2}
          placeholder="·"
          className={`${FIELD} !w-10 !px-0 text-center text-lg`}
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Habit name"
          className={FIELD}
        />
      </div>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className={`${FIELD} !h-9 !text-[12px]`}
      />
      <div>
        <p className="mb-[10px] font-mono text-[9.5px] tracking-[0.14em] text-[#615c52] uppercase">
          color
        </p>
        <div className="flex flex-wrap gap-[10px]">
          {HABIT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Pick color ${c}`}
              className="h-[22px] w-[22px] cursor-pointer rounded-full transition-all"
              style={{
                background: c,
                outline: color === c ? '1.5px solid #f4efe2' : '1.5px solid transparent',
                outlineOffset: 2,
              }}
            />
          ))}
        </div>
      </div>
      <div className="mt-[8px] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (confirmDelete) {
              remove.mutate();
            } else {
              setConfirmDelete(true);
              setTimeout(() => setConfirmDelete(false), 3000);
            }
          }}
          className="flex cursor-pointer items-center gap-[6px] rounded-full border border-[#3a2020] bg-transparent px-[12px] py-[7px] font-mono text-[10px] tracking-[0.14em] text-[#c4454b] uppercase transition-colors hover:border-[#5a3030] hover:bg-[#2a1012] hover:text-[#e66a70]"
        >
          <Trash2 size={11} strokeWidth={2} />
          {confirmDelete ? 'confirm delete' : 'delete habit'}
        </button>
        <button
          type="button"
          onClick={() => update.mutate()}
          disabled={!changed || update.isPending}
          className="cursor-pointer rounded-full px-[16px] py-[7px] font-mono text-[10px] font-medium tracking-[0.14em] uppercase transition-all disabled:cursor-not-allowed disabled:opacity-40"
          style={{
            background: changed ? color : '#1a1814',
            color: changed ? '#000' : '#615c52',
          }}
        >
          {update.isPending ? 'saving' : 'save'}
        </button>
      </div>
    </div>
  );
}
