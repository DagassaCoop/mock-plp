import 'server-only';
import type { ProductsPage } from '../model/types';

type GetProductsPageParams = { category: string | null; cursor: number; limit: number };

export async function getProductsPage(params: GetProductsPageParams): Promise<ProductsPage> {
  void params;
  return { items: [], total: 0, nextCursor: null };
}
