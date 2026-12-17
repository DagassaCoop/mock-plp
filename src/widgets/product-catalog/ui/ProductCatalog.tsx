'use client';

import { useMemo } from 'react';
import type { Category } from '@/entities/category';
import { useProductsInfiniteQuery } from '@/entities/product';
import type { RichContentSlot } from '@/entities/rich-content';
import { useCategoryParam } from '@/features/filter-by-category';
import { buildGridItems } from '../lib/buildGridItems';
import { useColumnCount } from '../model/useColumnCount';
import { ProductGrid } from './ProductGrid';

type ProductCatalogProps = {
  categories: Category[];
  slots: RichContentSlot[];
};

export function ProductCatalog({ categories, slots }: ProductCatalogProps) {
  const { category } = useCategoryParam(categories);
  const { data } = useProductsInfiniteQuery(category);
  const columns = useColumnCount();

  const items = useMemo(
    () =>
      buildGridItems({
        products: data?.pages.flatMap((page) => page.items) ?? [],
        slots,
        columns,
        isComplete: false,
      }),
    [data, slots, columns],
  );

  return <ProductGrid items={items} columns={columns} />;
}
