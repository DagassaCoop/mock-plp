'use client';

import { useEffect } from 'react';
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
  const isInvalid = raw !== null && category === null && categories.length > 0;

  useEffect(() => {
    if (isInvalid) {
      void setRaw(null);
    }
  }, [isInvalid, setRaw]);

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
