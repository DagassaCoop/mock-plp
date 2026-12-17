'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefCallback } from 'react';

type UseInfiniteScrollOptions = {
  onLoadMore: () => void;
  enabled: boolean;
  rootMargin?: string;
};

export function useInfiniteScroll({
  onLoadMore,
  enabled,
  rootMargin = '400px',
}: UseInfiniteScrollOptions): RefCallback<Element> {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [element, setElement] = useState<Element | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    if (!element) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      { rootMargin },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      setIsIntersecting(false);
    };
  }, [element, rootMargin]);

  useEffect(() => {
    if (isIntersecting && enabled) {
      onLoadMoreRef.current();
    }
  }, [isIntersecting, enabled]);

  return useCallback((node: Element | null) => setElement(node), []);
}
