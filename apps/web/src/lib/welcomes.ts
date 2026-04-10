// Personal-assistant style welcome messages, picked by day-of-year within
// a time-of-day bucket. Stable all morning/afternoon/evening/night and rolls
// through the day and across days.
//
// NOTE: This is designed to be swapped for LLM-generated messages later:
// the function takes a Date, which is enough to key a daily cache
// (YYYY-MM-DD + time bucket) against a Claude API call in a server function.

const USER_NAME = 'martin';

const MORNING = [
  `welcome back, ${USER_NAME}. fresh day.`,
  `good morning, ${USER_NAME}.`,
  `morning, ${USER_NAME}. let's begin.`,
  `back again, ${USER_NAME}. early start.`,
  `good morning, ${USER_NAME}. small wins today?`,
  `${USER_NAME} — a new page to fill.`,
];

const AFTERNOON = [
  `welcome back, ${USER_NAME}.`,
  `afternoon check-in, ${USER_NAME}.`,
  `${USER_NAME}, the day is still yours.`,
  `back again, ${USER_NAME}. how's today shaping?`,
  `good afternoon, ${USER_NAME}.`,
];

const EVENING = [
  `evening, ${USER_NAME}. how did today go?`,
  `welcome back, ${USER_NAME}. winding down?`,
  `${USER_NAME}, end-of-day check-in.`,
  `evening, ${USER_NAME}. still time.`,
  `${USER_NAME}, the day's quiet hours.`,
];

const NIGHT = [
  `late night, ${USER_NAME}. no judgment.`,
  `${USER_NAME}, tomorrow is another page.`,
  `welcome back, ${USER_NAME}. quiet hours.`,
  `${USER_NAME}, still up?`,
];

function pool(hour: number): readonly string[] {
  if (hour < 5) return NIGHT;
  if (hour < 12) return MORNING;
  if (hour < 17) return AFTERNOON;
  if (hour < 21) return EVENING;
  return NIGHT;
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86_400_000);
}

export function getWelcomeMessage(date: Date = new Date()): string {
  const p = pool(date.getHours());
  const doy = dayOfYear(date);
  return p[doy % p.length] ?? `welcome back, ${USER_NAME}.`;
}
