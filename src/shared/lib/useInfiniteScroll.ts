'use client';

import type { RefCallback } from 'react';

type UseInfiniteScrollOptions = {
  onLoadMore: () => void;
  enabled: boolean;
  rootMargin?: string;
};

export function useInfiniteScroll(options: UseInfiniteScrollOptions): RefCallback<Element> {
  void options;
  return () => {};
}
