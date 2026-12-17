import { Button, Spinner } from '@/shared/ui';

type CatalogFooterProps = {
  total: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isNextPageError: boolean;
  onRetry: () => void;
};

export function CatalogFooter({ total, hasNextPage, isFetchingNextPage, isNextPageError, onRetry }: CatalogFooterProps) {
  if (isNextPageError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="text-sm font-semibold text-danger">Couldn&apos;t load more products.</p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    );
  }
  if (isFetchingNextPage) {
    return (
      <div className="flex items-center justify-center gap-3 py-8 text-sm text-fg-muted">
        <Spinner />
        <span>Loading more products…</span>
      </div>
    );
  }
  if (!hasNextPage) {
    return <p className="py-8 text-center text-sm text-fg-muted tabular-nums">You&apos;ve seen all {total} products</p>;
  }
  return null;
}
