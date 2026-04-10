import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type Props = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
};

export function Kicker({ as: Tag = 'span', className, ...props }: Props) {
  return (
    <Tag
      className={cn('font-mono text-[10px] tracking-[0.14em] text-ink-subtle uppercase', className)}
      {...props}
    />
  );
}
