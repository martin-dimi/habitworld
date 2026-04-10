import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../lib/api';
import { HABIT_COLORS } from '../lib/colors';
import { ColorPicker } from './color-picker';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Kicker } from './ui/kicker';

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
    <Card className="animate-rise-in p-3.5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) create.mutate();
        }}
        className="flex flex-col gap-2.5"
      >
        <div className="flex items-center gap-2.5">
          <Kicker>new habit</Kicker>
          <div className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-[auto_1fr] gap-2">
          <Input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="🌱"
            maxLength={2}
            className="w-10 px-0 text-center text-lg"
          />
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What do you want to become?"
          />
        </div>

        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          className="h-9 text-xs"
        />

        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-3">
          <ColorPicker value={color} onChange={setColor} />
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onDone}>
              cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              disabled={!name.trim() || create.isPending}
              style={{ background: color, color: '#000' }}
            >
              {create.isPending ? 'creating' : 'create'}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
