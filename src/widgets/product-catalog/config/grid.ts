export const GRID_BREAKPOINTS: ReadonlyArray<{ minWidth: number; columns: number }> = [
  { minWidth: 1024, columns: 4 },
  { minWidth: 640, columns: 3 },
  { minWidth: 0, columns: 2 },
];

export const GRID_COLUMNS_CLASS = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

export const DEFAULT_COLUMNS = 2;

export const MAX_COLUMNS = 4;
