'use client';

import { useEffect, useRef } from 'react';
import { useAnnounce } from '@/shared/ui';

type CatalogAnnouncementsParams = {
  category: string | null;
  categoryLabel: string | null;
  total: number;
  isSuccess: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  pageCount: number;
};

export function useCatalogAnnouncements({
  category,
  categoryLabel,
  total,
  isSuccess,
  isFetchingNextPage,
  hasNextPage,
  pageCount,
}: CatalogAnnouncementsParams): void {
  const announce = useAnnounce();
  const announcedCategory = useRef<string | null>(category);
  const announcedEndFor = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isSuccess || announcedCategory.current === category) {
      return;
    }
    announcedCategory.current = category;
    announcedEndFor.current = undefined;
    announce(categoryLabel ? `${total} products in ${categoryLabel}` : `${total} products`);
  }, [announce, category, categoryLabel, isSuccess, total]);

  useEffect(() => {
    if (isFetchingNextPage) {
      announce('Loading more products');
    }
  }, [announce, isFetchingNextPage]);

  useEffect(() => {
    if (!isSuccess || hasNextPage || pageCount < 2 || announcedEndFor.current === category) {
      return;
    }
    announcedEndFor.current = category;
    announce(`All ${total} products shown`);
  }, [announce, category, hasNextPage, isSuccess, pageCount, total]);
}
