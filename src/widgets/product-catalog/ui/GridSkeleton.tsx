import type { CSSProperties } from 'react';
import { Skeleton } from '@/shared/ui';

type GridSkeletonProps = { columns: number };

export function GridSkeleton({ columns }: GridSkeletonProps) {
  const style = { '--columns': columns } as CSSProperties;

  return (
    <ul
      id="products"
      tabIndex={-1}
      role="list"
      aria-busy="true"
      aria-label="Loading products"
      style={style}
      className="grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-3 outline-none md:gap-4 lg:gap-6"
    >
      {Array.from({ length: columns * 2 }, (_, index) => (
        <li key={index} className="flex flex-col gap-2 rounded-xl border border-border p-3">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-11 w-full" />
        </li>
      ))}
    </ul>
  );
}
