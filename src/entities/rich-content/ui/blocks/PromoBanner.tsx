import { useId } from 'react';
import { Button } from '@/shared/ui';
import type { PromoBannerProps } from '../../model/types';

export function PromoBanner({ title, text, ctaLabel }: PromoBannerProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-xl bg-primary-subtle p-6 md:flex-row md:items-center md:justify-between md:p-8"
    >
      <div>
        <h2 id={titleId} className="text-xl font-bold text-fg md:text-2xl">
          {title}
        </h2>
        <p className="text-fg">{text}</p>
      </div>
      {ctaLabel ? <Button>{ctaLabel}</Button> : null}
    </section>
  );
}
