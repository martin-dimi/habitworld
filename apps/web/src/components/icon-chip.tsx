type Props = {
  icon?: string | null;
  size?: 'sm' | 'lg';
};

export function IconChip({ icon, size = 'sm' }: Props) {
  const isLg = size === 'lg';
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg border border-input bg-inset leading-none ${
        isLg ? 'h-11 w-11 text-[22px]' : 'h-8 w-8 text-base'
      }`}
    >
      {icon ?? '·'}
    </div>
  );
}
