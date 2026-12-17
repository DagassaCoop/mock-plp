import type { ProductCard } from '@/entities/product';
import type { RichBlock } from '@/entities/rich-content';

export type GridItem =
  | { kind: 'product'; key: string; product: ProductCard }
  | { kind: 'rich'; key: string; block: RichBlock };
