import type { Habit } from '@habitworld/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../lib/api';

const DAYS = 84;
const COLS = 12;

function lastNDays(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const day = new Date(d);
    day.setDate(d.getDate() - i);
    out.push(day.toISOString().slice(0, 10));
  }
  return out;
}

export function HabitGrid({ habit }: { habit: Habit }) {
  const qc = useQueryClient();
  const { data: completions } = useQuery({
    queryKey: ['completions', habit.id],
    queryFn: () => api.listCompletions(habit.id),
  });

  const toggle = useMutation({
    mutationFn: (date: string) => api.toggleCompletion(habit.id, date),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['completions', habit.id] }),
  });

  const done = new Set(completions?.map((c) => c.date) ?? []);
  const days = lastNDays(DAYS);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{habit.name}</Text>
        <View style={[styles.dot, { backgroundColor: habit.color }]} />
      </View>
      <View style={styles.grid}>
        {days.map((date) => (
          <Pressable
            key={date}
            onPress={() => toggle.mutate(date)}
            style={[
              styles.cell,
              { backgroundColor: done.has(date) ? habit.color : '#2a2a2e' },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const CELL = 14;
const GAP = 3;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#18181b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { color: '#fafafa', fontSize: 16, fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: COLS * (CELL + GAP),
    gap: GAP,
  },
  cell: { width: CELL, height: CELL, borderRadius: 3 },
});
