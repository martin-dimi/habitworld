import { isoDate } from './date';

export function computeStreak(dates: Set<string>): number {
  let streak = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (!dates.has(isoDate(d))) d.setDate(d.getDate() - 1);
  while (dates.has(isoDate(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function computeLongestStreak(dates: Set<string>): number {
  if (dates.size === 0) return 0;
  const sorted = [...dates].sort();
  let longest = 1;
  let current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prevStr = sorted[i - 1];
    const curStr = sorted[i];
    if (!prevStr || !curStr) continue;
    const diffDays = Math.round(
      (new Date(curStr).getTime() - new Date(prevStr).getTime()) / 86_400_000,
    );
    if (diffDays === 1) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

const MONTH_LABELS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export type MonthBucket = {
  key: string;
  label: string;
  count: number;
};

export function monthlyBuckets(dates: Set<string>, months = 12): MonthBucket[] {
  const now = new Date();
  now.setDate(1);
  now.setHours(0, 0, 0, 0);

  const out: MonthBucket[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - i);
    const year = d.getFullYear();
    const monthIdx = d.getMonth();
    const prefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}-`;
    let count = 0;
    for (const date of dates) {
      if (date.startsWith(prefix)) count++;
    }
    out.push({
      key: `${year}-${monthIdx}`,
      label: MONTH_LABELS[monthIdx] ?? '',
      count,
    });
  }
  return out;
}
