import { createLoader, parseAsString } from 'nuqs/server';

export const categoryParser = parseAsString.withOptions({ history: 'replace' });

export const loadCategoryParam = createLoader({ category: categoryParser });
