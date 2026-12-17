'use client';

import { useMemo, useRef } from 'react';
import type { Category } from '@/entities/category';
import { useProductsInfiniteQuery } from '@/entities/product';
import type { ProductCard } from '@/entities/product';
import type { RichContentSlot } from '@/entities/rich-content';
import { useCategoryParam } from '@/features/filter-by-category';
import { PAGE_SIZE } from '@/shared/config';
import { useInfiniteScroll } from '@/shared/lib';
import { Button, StateMessage } from '@/shared/ui';
import { MAX_COLUMNS } from '../config/grid';
import { buildGridItems } from '../lib/buildGridItems';
import { useColumnCount } from '../model/useColumnCount';
import { CatalogFooter } from './CatalogFooter';
import { EmptyIcon } from './EmptyIcon';
import { ErrorIcon } from './ErrorIcon';
import { GridSkeleton } from './GridSkeleton';
import { ProductGrid } from './ProductGrid';
import { useCatalogAnnouncements } from './useCatalogAnnouncements';
import { useScrollToTopOnChange } from './useScrollToTopOnChange';

type ProductCatalogProps = {
  categories: Category[];
  slots: RichContentSlot[];
};

function dedupeById(pages: ReadonlyArray<{ items: ProductCard[] }>): ProductCard[] {
  const byId = new Map<number, ProductCard>();
  pages.forEach((page) => page.items.forEach((product) => byId.set(product.id, product)));
  return Array.from(byId.values());
}

export function ProductCatalog({ categories, slots }: ProductCatalogProps) {
  const { category, clear } = useCategoryParam(categories);
  const {
    data,
    isPending,
    isError,
    isSuccess,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    refetch,
  } = useProductsInfiniteQuery(category);
  const columns = useColumnCount();
  const sectionRef = useRef<HTMLDivElement>(null);

  const pages = data?.pages;
  const products = useMemo(() => dedupeById(pages ?? []), [pages]);
  const total = pages?.[0]?.total ?? 0;
  const categoryLabel = categories.find((item) => item.value === category)?.label ?? null;

  const items = useMemo(
    () => buildGridItems({ products, slots, columns, isComplete: !hasNextPage && isSuccess }),
    [products, slots, columns, hasNextPage, isSuccess],
  );

  const sentinelRef = useInfiniteScroll({
    onLoadMore: () => void fetchNextPage(),
    enabled: hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
  });

  useScrollToTopOnChange(sectionRef, category);
  useCatalogAnnouncements({
    category,
    categoryLabel,
    total,
    isSuccess,
    isFetchingNextPage,
    hasNextPage,
    pageCount: pages?.length ?? 0,
  });

  function renderBody() {
    if (isPending) {
      return <GridSkeleton count={PAGE_SIZE} />;
    }
    if (isError && !data) {
      return (
        <div id="products" tabIndex={-1} className="outline-none">
          <StateMessage
            tone="danger"
            icon={<ErrorIcon />}
            title="We couldn't load products."
            action={<Button onClick={() => void refetch()}>Try again</Button>}
          />
        </div>
      );
    }
    if (products.length === 0) {
      return (
        <div id="products" tabIndex={-1} className="outline-none">
          <StateMessage
            icon={<EmptyIcon />}
            title="No products found"
            description="Try a different category."
            action={<Button onClick={clear}>Clear filter</Button>}
          />
        </div>
      );
    }
    return (
      <>
        <p className="mb-4 text-sm text-fg-muted tabular-nums">
          {categoryLabel ? `${total} products in ${categoryLabel}` : `${total} products`}
        </p>
        <ProductGrid items={items} eagerCount={MAX_COLUMNS} />
        {hasNextPage ? <div ref={sentinelRef} aria-hidden="true" className="h-px" /> : null}
        <CatalogFooter
          total={total}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isNextPageError={isFetchNextPageError}
          onRetry={() => void fetchNextPage()}
        />
      </>
    );
  }

  return (
    <div ref={sectionRef} className="scroll-mt-4">
      {renderBody()}
    </div>
  );
}
