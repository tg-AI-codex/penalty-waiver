import { cn } from '@/lib/cn';
import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef } from 'react';

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 text-sm font-medium transition-all focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60',
  {
    variants: {
      variant: {
        primary:
          'bg-ink-900 text-cream hover:bg-ink-700 border border-ink-900 hover:border-ink-700',
        gold: 'bg-gold-500 text-ink-900 hover:bg-gold-600 border border-gold-500 hover:border-gold-600',
        outline:
          'bg-transparent text-ink-900 border border-ink-900 hover:bg-ink-900 hover:text-cream',
        ghost: 'bg-transparent text-ink-700 hover:text-ink-900',
      },
      size: {
        md: 'px-5 py-3',
        lg: 'px-6 py-3.5',
        sm: 'px-4 py-2',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonStyles>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonStyles({ variant, size, fullWidth }), className)}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
