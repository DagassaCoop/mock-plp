import 'server-only';
import { fetchAllProducts, fetchProductsByCategory } from '@/shared/api/server';
import type { FakeStoreProduct } from '@/shared/api/server';
import type { ProductCard, ProductsPage } from '../model/types';

type GetProductsPageParams = { category: string | null; cursor: number; limit: number };

function toProductCard({ id, title, price, image, rating }: FakeStoreProduct): ProductCard {
  return { id, title, price, image, rating };
}

export async function getProductsPage({ category, cursor, limit }: GetProductsPageParams): Promise<ProductsPage> {
  const products = category ? await fetchProductsByCategory(category) : await fetchAllProducts();
  const sorted = [...products].sort((a, b) => a.id - b.id);
  const end = cursor + limit;
  return {
    items: sorted.slice(cursor, end).map(toProductCard),
    total: sorted.length,
    nextCursor: end < sorted.length ? end : null,
  };
}
