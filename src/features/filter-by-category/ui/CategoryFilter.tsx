'use client';

import type { Category } from '@/entities/category';

type CategoryFilterProps = { categories: Category[] };

export function CategoryFilter({ categories }: CategoryFilterProps) {
  return (
    <nav aria-label="Product filters" data-category-count={categories.length}>
      <span className="text-sm text-fg-muted">All</span>
    </nav>
  );
}
