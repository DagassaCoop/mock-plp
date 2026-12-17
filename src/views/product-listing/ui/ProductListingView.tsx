import { getCategories } from '@/entities/category/server';
import { CategoryFilter, loadCategoryParam } from '@/features/filter-by-category';
import { ProductCatalog } from '@/widgets/product-catalog';
import { richContentSlots } from '../config/richContent';

type ProductListingViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function ProductListingView({ searchParams }: ProductListingViewProps) {
  const [categories] = await Promise.all([getCategories(), loadCategoryParam(searchParams)]);

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
      <header className="py-6">
        <h1 className="text-2xl font-bold md:text-3xl">Products</h1>
      </header>
      <CategoryFilter categories={categories} />
      <main className="py-6">
        <ProductCatalog categories={categories} slots={richContentSlots} />
      </main>
    </div>
  );
}
