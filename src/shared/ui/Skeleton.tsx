import { cn } from '../lib/cn';

type SkeletonProps = { className?: string };

export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('rounded-lg bg-surface-muted motion-safe:animate-pulse', className)} />;
}
