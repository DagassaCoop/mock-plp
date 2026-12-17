import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

type StateMessageProps = {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: 'neutral' | 'danger';
};

export function StateMessage({ icon, title, description, action, tone = 'neutral' }: StateMessageProps) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className="flex flex-col items-center gap-3 px-4 py-12 text-center"
    >
      <div aria-hidden="true" className={cn('size-10', tone === 'danger' ? 'text-danger' : 'text-fg-muted')}>
        {icon}
      </div>
      <p className={cn('text-base font-semibold', tone === 'danger' ? 'text-danger' : 'text-fg')}>{title}</p>
      {description ? <p className="text-sm text-fg-muted">{description}</p> : null}
      {action}
    </div>
  );
}
