import { db } from './index';
import { completions, habits } from './schema';

type SeedHabit = {
  name: string;
  description: string;
  color: string;
  icon: string;
  pattern: number;
};

const SEED_HABITS: SeedHabit[] = [
  {
    name: 'Wake up before 10am',
    description: 'Out of bed, not just awake.',
    color: '#f59e0b',
    icon: '🌅',
    pattern: 0.82,
  },
  {
    name: 'Make and eat breakfast',
    description: 'Real food, not just coffee.',
    color: '#22c55e',
    icon: '🥐',
    pattern: 0.7,
  },
  {
    name: 'Workout',
    description: 'Every other day is a win.',
    color: '#ef4444',
    icon: '💪',
    pattern: 0.48,
  },
  {
    name: 'Make and eat lunch',
    description: 'Cook, sit, chew.',
    color: '#06b6d4',
    icon: '🥗',
    pattern: 0.78,
  },
  {
    name: 'Deep work 2h',
    description: 'On a project that matters.',
    color: '#8b5cf6',
    icon: '💻',
    pattern: 0.62,
  },
  {
    name: 'Sleep before midnight',
    description: 'Lights out by 12.',
    color: '#ec4899',
    icon: '🌙',
    pattern: 0.66,
  },
];

function isoDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function main() {
  const existing = await db.select().from(habits).all();
  if (existing.length > 0) {
    console.log(`DB already has ${existing.length} habits, skipping seed.`);
    return;
  }

  for (const h of SEED_HABITS) {
    const { pattern, ...fields } = h;
    const [row] = await db.insert(habits).values(fields).returning();
    if (!row) continue;

    const days: string[] = [];
    let momentum = 0.5;
    for (let i = 314; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const p = pattern * 0.7 + momentum * 0.3;
      const done = Math.random() < p;
      if (done) {
        days.push(isoDate(d));
        momentum = Math.min(1, momentum + 0.12);
      } else {
        momentum = Math.max(0, momentum - 0.08);
      }
    }

    if (days.length) {
      await db.insert(completions).values(days.map((date) => ({ habitId: row.id, date })));
    }
    console.log(`Seeded "${row.name}" with ${days.length}/315 completions`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
