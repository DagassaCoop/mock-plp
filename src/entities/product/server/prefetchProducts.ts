import 'server-only';
import type { QueryClient } from '@tanstack/react-query';
import { productsInfiniteOptions } from '../api/productsQuery';
import { getProductsPage } from './getProductsPage';

type PrefetchProductsParams = { category: string | null; limit: number };

export async function prefetchProducts(queryClient: QueryClient, params: PrefetchProductsParams): Promise<void> {
  await queryClient
    .prefetchInfiniteQuery({
      ...productsInfiniteOptions(params),
      queryFn: ({ pageParam }) =>
        getProductsPage({ category: params.category, cursor: pageParam, limit: params.limit }),
    })
    .catch(() => {});
}
