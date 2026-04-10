import type { CalendarCell } from '../lib/date';

type Props = {
  cell: CalendarCell;
  isDone: boolean;
  interactive: boolean;
  onToggle?: (date: string) => void;
};

const SWATCH_CLASSES =
  'block h-full w-full rounded-[2px] bg-[color-mix(in_oklab,var(--habit-color)_16%,var(--color-background))] transition-[background-color,transform] duration-150 data-[done=true]:bg-[var(--habit-color)] data-[future=true]:bg-[color-mix(in_oklab,var(--habit-color)_5%,var(--color-background))] data-[today=true]:shadow-[inset_0_0_0_1px_rgba(244,239,226,0.6)] data-[today=true]:data-[done=true]:shadow-[inset_0_0_0_1px_rgba(10,9,8,0.7)]';

export function DayCell({ cell, isDone, interactive, onToggle }: Props) {
  const swatch = (
    <span
      data-done={isDone ? 'true' : undefined}
      data-future={cell.isFuture ? 'true' : undefined}
      data-today={cell.isToday ? 'true' : undefined}
      className={
        interactive
          ? `${SWATCH_CLASSES} group-hover:scale-[1.4] group-disabled:scale-100`
          : SWATCH_CLASSES
      }
    />
  );

  if (!interactive) {
    return (
      <div className="block aspect-square w-full" title={cell.date}>
        {swatch}
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={cell.isFuture}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onToggle?.(cell.date);
      }}
      aria-label={cell.date}
      title={cell.date}
      className="group m-0 block aspect-square w-full cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default"
    >
      {swatch}
    </button>
  );
}
