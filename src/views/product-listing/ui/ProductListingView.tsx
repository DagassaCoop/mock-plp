import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Category } from '@/entities/category';
import { getCategories } from '@/entities/category/server';
import { prefetchProducts } from '@/entities/product/server';
import { CategoryFilter, loadCategoryParam, resolveCategory } from '@/features/filter-by-category';
import { getQueryClient } from '@/shared/api';
import { PAGE_SIZE } from '@/shared/config';
import { ProductCatalog } from '@/widgets/product-catalog';
import { richContentSlots } from '../config/richContent';

type ProductListingViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function loadCategories(): Promise<Category[]> {
  try {
    return await getCategories();
  } catch {
    return [];
  }
}

export async function ProductListingView({ searchParams }: ProductListingViewProps) {
  const [categories, { category: rawCategory }] = await Promise.all([
    loadCategories(),
    loadCategoryParam(searchParams),
  ]);
  const category = resolveCategory(rawCategory, categories);

  const queryClient = getQueryClient();
  await prefetchProducts(queryClient, { category, limit: PAGE_SIZE });

  return (
    <>
      <a
        href="#products"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-on-primary focus:outline-2 focus:outline-offset-2 focus:outline-focus"
      >
        Skip to products
      </a>
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <header className="py-6">
          <h1 className="text-2xl font-bold md:text-3xl">Products</h1>
        </header>
        <CategoryFilter categories={categories} />
        <main className="py-6">
          <HydrationBoundary state={dehydrate(queryClient)}>
            <ProductCatalog categories={categories} slots={richContentSlots} />
          </HydrationBoundary>
        </main>
      </div>
    </>
  );
}
