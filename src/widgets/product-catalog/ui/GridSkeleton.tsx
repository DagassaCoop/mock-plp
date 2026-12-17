import { Skeleton } from '@/shared/ui';
import { GRID_COLUMNS_CLASS } from '../config/grid';

type GridSkeletonProps = { count: number };

export function GridSkeleton({ count }: GridSkeletonProps) {
  return (
    <>
      <Skeleton className="mb-4 h-5 w-32" />
      <ul
        id="products"
        tabIndex={-1}
        role="list"
        aria-busy="true"
        aria-label="Loading products"
        className={`grid ${GRID_COLUMNS_CLASS} gap-3 outline-none md:gap-4 lg:gap-6`}
      >
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="flex flex-col gap-2 rounded-xl border border-border p-3">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-11 w-full" />
          </li>
        ))}
      </ul>
    </>
  );
}
