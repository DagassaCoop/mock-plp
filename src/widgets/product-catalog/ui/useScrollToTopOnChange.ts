'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

export function useScrollToTopOnChange(target: RefObject<HTMLElement | null>, key: string | null): void {
  const previousKey = useRef(key);

  useEffect(() => {
    if (previousKey.current === key) {
      return;
    }
    previousKey.current = key;
    const element = target.current;
    if (!element || element.getBoundingClientRect().top >= 0) {
      return;
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
  }, [key, target]);
}
