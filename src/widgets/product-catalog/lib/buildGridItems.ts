import type { ProductCard } from '@/entities/product';
import type { RichContentSlot } from '@/entities/rich-content';
import type { GridItem } from '../model/types';

type BuildGridItemsParams = {
  products: ProductCard[];
  slots: RichContentSlot[];
  columns: number;
  isComplete: boolean;
};

export function buildGridItems(params: BuildGridItemsParams): GridItem[] {
  return params.products.map((product) => ({
    kind: 'product',
    key: `product-${product.id}`,
    product,
  }));
}
