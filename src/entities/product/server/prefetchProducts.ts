import 'server-only';
import type { QueryClient } from '@tanstack/react-query';

type PrefetchProductsParams = { category: string | null; limit: number };

export async function prefetchProducts(queryClient: QueryClient, params: PrefetchProductsParams): Promise<void> {
  void queryClient;
  void params;
}
