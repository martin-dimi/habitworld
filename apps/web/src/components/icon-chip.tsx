type Props = {
  icon?: string | null;
  size?: 'sm' | 'lg';
};

export function IconChip({ icon, size = 'sm' }: Props) {
  const isLg = size === 'lg';
  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[#1f1d18] bg-[#0e0d0c] leading-none ${
        isLg ? 'h-[44px] w-[44px] rounded-[10px] text-[22px]' : 'h-8 w-8 rounded-[9px] text-[16px]'
      }`}
    >
      {icon ?? '·'}
    </div>
  );
}
