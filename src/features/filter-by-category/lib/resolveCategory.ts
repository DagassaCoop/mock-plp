import type { Category } from '@/entities/category';

export function resolveCategory(raw: string | null, categories: Category[]): string | null {
  if (raw === null) {
    return null;
  }
  return categories.some((category) => category.value === raw) ? raw : null;
}
