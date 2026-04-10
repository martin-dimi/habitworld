import { type VariantProps, cva } from 'class-variance-authority';
import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-mono text-[10px] tracking-[0.14em] uppercase transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40',
  {
    variants: {
      variant: {
        default: 'rounded-full bg-primary font-medium text-primary-foreground hover:brightness-110',
        outline:
          'rounded-full border border-input bg-transparent text-ink-muted hover:border-ink-ghost hover:bg-accent hover:text-foreground',
        ghost: 'text-ink-subtle hover:text-foreground',
        destructive:
          'rounded-full border border-[#3a2020] bg-transparent text-destructive hover:border-[#5a3030] hover:bg-[#2a1012] hover:text-[#e66a70]',
        icon: 'rounded-lg border border-input bg-transparent text-ink-ghost hover:border-ink-ghost hover:text-ink-muted active:scale-95',
      },
      size: {
        default: 'px-3.5 py-2',
        sm: 'px-3 py-1 text-[9px]',
        lg: 'px-5 py-2',
        icon: 'h-8 w-8 p-0',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  ),
);
Button.displayName = 'Button';

export { Button, buttonVariants };
