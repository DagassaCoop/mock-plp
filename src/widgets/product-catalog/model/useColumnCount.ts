'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_COLUMNS, GRID_BREAKPOINTS } from '../config/grid';

function toQuery(minWidth: number): string {
  return `(min-width: ${minWidth}px)`;
}

function subscribe(onChange: () => void): () => void {
  const lists = GRID_BREAKPOINTS.map(({ minWidth }) => window.matchMedia(toQuery(minWidth)));
  lists.forEach((list) => list.addEventListener('change', onChange));
  return () => lists.forEach((list) => list.removeEventListener('change', onChange));
}

function getSnapshot(): number {
  const match = GRID_BREAKPOINTS.find(({ minWidth }) => window.matchMedia(toQuery(minWidth)).matches);
  return match ? match.columns : DEFAULT_COLUMNS;
}

function getServerSnapshot(): number | null {
  return null;
}

export function useColumnCount(): number | null {
  return useSyncExternalStore<number | null>(subscribe, getSnapshot, getServerSnapshot);
}
