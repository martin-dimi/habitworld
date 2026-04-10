export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayIso(): string {
  return isoDate(new Date());
}

export type CalendarCell = {
  date: string;
  isFuture: boolean;
  isToday: boolean;
  dayOfMonth: number;
  monthIndex: number;
};

export function buildCalendar(weeks = 17): CalendarCell[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(today);
  end.setDate(end.getDate() + (6 - end.getDay()));

  const start = new Date(end);
  start.setDate(end.getDate() - (weeks * 7 - 1));

  const columns: CalendarCell[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < weeks; w++) {
    const col: CalendarCell[] = [];
    for (let d = 0; d < 7; d++) {
      col.push({
        date: isoDate(cursor),
        isFuture: cursor.getTime() > today.getTime(),
        isToday: cursor.getTime() === today.getTime(),
        dayOfMonth: cursor.getDate(),
        monthIndex: cursor.getMonth(),
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(col);
  }
  return columns;
}

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function monthMarkers(
  columns: CalendarCell[][],
): Array<{ col: number; label: string }> {
  const out: Array<{ col: number; label: string }> = [];
  let lastMonth = -1;
  columns.forEach((col, i) => {
    const hit = col.find((c) => c.dayOfMonth <= 7 && !c.isFuture);
    if (hit && hit.monthIndex !== lastMonth) {
      out.push({ col: i, label: MONTH_LABELS[hit.monthIndex]! });
      lastMonth = hit.monthIndex;
    }
  });
  return out;
}
