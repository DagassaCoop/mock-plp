'use client';

import { useQueryState } from 'nuqs';
import type { Category } from '@/entities/category';
import { resolveCategory } from '../lib/resolveCategory';
import { categoryParser } from './searchParams';

type UseCategoryParamResult = {
  category: string | null;
  setCategory: (value: string | null) => void;
  clear: () => void;
};

export function useCategoryParam(categories: Category[]): UseCategoryParamResult {
  const [raw, setRaw] = useQueryState('category', categoryParser);
  const category = resolveCategory(raw, categories);

  return {
    category,
    setCategory: (value) => {
      void setRaw(value);
    },
    clear: () => {
      void setRaw(null);
    },
  };
}
