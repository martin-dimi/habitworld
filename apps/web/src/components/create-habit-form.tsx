import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../lib/api';
import { HABIT_COLORS } from '../lib/colors';
import { CARD_CLASSES, FIELD_CLASSES, MONO_LABEL_CLASSES } from '../lib/ui';
import { ColorPicker } from './color-picker';

type Props = { onDone: () => void };

export function CreateHabitForm({ onDone }: Props) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>(HABIT_COLORS[3]);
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
      className={`${CARD_CLASSES} animate-rise-in flex flex-col gap-[10px] p-[14px]`}
    >
      <div className="flex items-center gap-[10px]">
        <span className={MONO_LABEL_CLASSES}>new habit</span>
        <div className="h-px flex-1 bg-[#1c1a16]" />
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-[8px]">
        <input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          placeholder="🌱"
          maxLength={2}
          className={`${FIELD_CLASSES} !w-10 !px-0 text-center text-lg`}
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="What do you want to become?"
          className={FIELD_CLASSES}
        />
      </div>
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className={`${FIELD_CLASSES} !h-9 !text-[12px]`}
      />
      <div className="mt-[2px] flex flex-wrap items-center justify-between gap-3">
        <ColorPicker value={color} onChange={setColor} />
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
