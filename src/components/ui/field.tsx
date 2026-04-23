import { cn } from '@/lib/cn';
import { forwardRef } from 'react';

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(
  ({ label, hint, error, id, className, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-medium uppercase tracking-[0.18em] text-ink-500"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          {...props}
          className={cn(
            'border-0 border-b border-border bg-transparent px-0 py-3 text-base text-ink-900 placeholder:text-ink-300',
            'transition-colors focus:border-ink-900 focus:outline-none focus:ring-0',
            error && 'border-danger',
            className,
          )}
        />
        {hint && !error && <p className="text-xs text-ink-400">{hint}</p>}
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
    );
  },
);
Field.displayName = 'Field';
