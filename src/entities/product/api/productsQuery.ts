import { infiniteQueryOptions, useInfiniteQuery } from '@tanstack/react-query';
import { PAGE_SIZE } from '@/shared/config';
import type { ProductsPage } from '../model/types';

type ListParams = { category: string | null; limit: number };
type FetchParams = ListParams & { cursor: number; signal?: AbortSignal };

export const productsKeys = {
  list: ({ category, limit }: ListParams) => ['products', 'list', { category, limit }] as const,
};

export async function fetchProductsPage({ category, limit, cursor, signal }: FetchParams): Promise<ProductsPage> {
  const search = new URLSearchParams({ cursor: String(cursor), limit: String(limit) });
  if (category) search.set('category', category);
  const response = await fetch(`/api/products?${search.toString()}`, { signal });
  if (!response.ok) throw new Error(`Products request failed with ${response.status}`);
  return (await response.json()) as ProductsPage;
}

export function productsInfiniteOptions(params: ListParams) {
  return infiniteQueryOptions({
    queryKey: productsKeys.list(params),
    queryFn: ({ pageParam, signal }) =>
      fetchProductsPage({ category: params.category, limit: params.limit, cursor: pageParam, signal }),
    initialPageParam: 0,
    getNextPageParam: (last: ProductsPage) => last.nextCursor ?? undefined,
  });
}

export function useProductsInfiniteQuery(category: string | null) {
  return useInfiniteQuery(productsInfiniteOptions({ category, limit: PAGE_SIZE }));
}
