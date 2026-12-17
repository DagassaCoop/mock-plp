import { useId } from 'react';

type RatingProps = { rate: number; count: number };

const STAR_PATH =
  'M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.1l-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.5z';
const STAR_COUNT = 5;

function starFill(rate: number, index: number): number {
  return Math.min(1, Math.max(0, rate - index));
}

export function Rating({ rate, count }: RatingProps) {
  const baseId = useId();

  return (
    <div
      role="img"
      aria-label={`Rated ${rate} out of 5, ${count} reviews`}
      className="flex items-center gap-1"
    >
      <span aria-hidden="true" className="flex items-center">
        {Array.from({ length: STAR_COUNT }, (_, index) => {
          const gradientId = `${baseId}-${index}`;
          const percent = starFill(rate, index) * 100;
          return (
            <svg key={index} viewBox="0 0 20 20" className="size-4">
              <defs>
                <linearGradient id={gradientId}>
                  <stop offset={`${percent}%`} stopColor="var(--color-rating)" />
                  <stop offset={`${percent}%`} stopColor="var(--color-border)" />
                </linearGradient>
              </defs>
              <path d={STAR_PATH} fill={`url(#${gradientId})`} />
            </svg>
          );
        })}
      </span>
      <span aria-hidden="true" className="text-xs text-fg-muted tabular-nums sm:text-sm">
        {rate}
      </span>
      <span aria-hidden="true" className="text-xs text-fg-muted tabular-nums sm:text-sm">
        ({count})
      </span>
    </div>
  );
}
