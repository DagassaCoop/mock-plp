import { infiniteQueryOptions, useInfiniteQuery } from '@tanstack/react-query';
import { PAGE_SIZE } from '@/shared/config';
import type { ProductsPage } from '../model/types';

type ListParams = { category: string | null; limit: number };
type FetchParams = ListParams & { cursor: number; signal?: AbortSignal };

export const productsKeys = {
  list: ({ category, limit }: ListParams) => ['products', 'list', { category, limit }] as const,
};

export async function fetchProductsPage(params: FetchParams): Promise<ProductsPage> {
  void params;
  return { items: [], total: 0, nextCursor: null };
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
