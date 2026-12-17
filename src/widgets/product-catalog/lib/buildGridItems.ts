import type { ProductCard } from '@/entities/product';
import type { RichContentSlot } from '@/entities/rich-content';
import type { GridItem } from '../model/types';

type BuildGridItemsParams = {
  products: ProductCard[];
  slots: RichContentSlot[];
  columns: number;
  isComplete: boolean;
};

function toRichItem(slot: RichContentSlot): GridItem {
  return { kind: 'rich', key: `rich-${slot.id}`, block: slot.block };
}

export function buildGridItems({ products, slots, columns, isComplete }: BuildGridItemsParams): GridItem[] {
  const pending = slots
    .filter((slot) => slot.afterRow >= 1)
    .sort((a, b) => a.afterRow - b.afterRow)
    .map((slot) => ({ slot, target: slot.afterRow * columns }));

  const items: GridItem[] = [];
  products.forEach((product, index) => {
    items.push({ kind: 'product', key: `product-${product.id}`, product });
    pending
      .filter(({ target }) => target === index + 1)
      .forEach(({ slot }) => items.push(toRichItem(slot)));
  });

  if (isComplete) {
    pending
      .filter(({ target }) => target > products.length)
      .forEach(({ slot }) => items.push(toRichItem(slot)));
  }

  return items;
}
