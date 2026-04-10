import { HABIT_COLORS } from '../lib/colors';

type Props = {
  value: string;
  onChange: (color: string) => void;
  size?: number;
};

export function ColorPicker({ value, onChange, size = 18 }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {HABIT_COLORS.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          aria-label={`Pick color ${c}`}
          className="cursor-pointer rounded-full transition-all"
          style={{
            width: size,
            height: size,
            background: c,
            outline:
              value === c ? '1.5px solid var(--color-foreground)' : '1.5px solid transparent',
            outlineOffset: 2,
          }}
        />
      ))}
    </div>
  );
}
