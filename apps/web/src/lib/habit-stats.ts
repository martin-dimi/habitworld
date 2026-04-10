import { isoDate } from './date';

export function computeStreak(dates: Set<string>): number {
  let streak = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (!dates.has(isoDate(d))) {
    d.setDate(d.getDate() - 1);
  }
  while (dates.has(isoDate(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function completionsInLastNDays(dates: Set<string>, n: number): number {
  let count = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    if (dates.has(isoDate(d))) count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

export function doneToday(dates: Set<string>): boolean {
  return dates.has(isoDate(new Date()));
}
