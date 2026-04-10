import type { Habit } from '@habitworld/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ColorPicker } from './color-picker';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Kicker } from './ui/kicker';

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
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <Input
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          maxLength={2}
          placeholder="·"
          className="w-10 px-0 text-center text-lg"
        />
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Habit name" />
      </div>
      <Input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="h-9 text-xs"
      />
      <div>
        <Kicker className="mb-2.5 block">color</Kicker>
        <ColorPicker value={color} onChange={setColor} size={22} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <Button
          variant="destructive"
          onClick={() => {
            if (confirmDelete) {
              remove.mutate();
            } else {
              setConfirmDelete(true);
              setTimeout(() => setConfirmDelete(false), 3000);
            }
          }}
        >
          <Trash2 size={11} strokeWidth={2} />
          {confirmDelete ? 'confirm delete' : 'delete habit'}
        </Button>
        <Button
          variant="default"
          onClick={() => update.mutate()}
          disabled={!changed || update.isPending}
          style={
            changed
              ? { background: color, color: '#000' }
              : { background: 'var(--color-muted)', color: 'var(--color-ink-subtle)' }
          }
        >
          {update.isPending ? 'saving' : 'save'}
        </Button>
      </div>
    </div>
  );
}
