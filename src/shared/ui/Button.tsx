import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> & {
  variant?: 'primary' | 'ghost';
  className?: string;
};

const variantClasses = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  ghost: 'bg-transparent text-primary hover:bg-surface-muted',
};

export function Button({ variant = 'primary', className, type = 'button', ...rest }: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        'data-disabled:cursor-not-allowed data-disabled:opacity-60',
        variantClasses[variant],
        className,
      )}
      {...rest}
    />
  );
}
