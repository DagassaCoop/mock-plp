import 'server-only';
import { fetchCategories } from '@/shared/api/server';
import { toCategoryLabel } from '../lib/toCategoryLabel';
import type { Category } from '../model/types';

export async function getCategories(): Promise<Category[]> {
  const values = await fetchCategories();
  return values.map((value) => ({ value, label: toCategoryLabel(value) }));
}
