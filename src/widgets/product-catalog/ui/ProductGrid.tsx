import { ProductTile } from '@/entities/product';
import { RichBlockRenderer } from '@/entities/rich-content';
import { AddToCartButton } from '@/features/add-to-cart';
import { GRID_COLUMNS_CLASS } from '../config/grid';
import type { GridItem } from '../model/types';

type ProductGridProps = {
  items: GridItem[];
  eagerCount: number;
};

export function ProductGrid({ items, eagerCount }: ProductGridProps) {
  return (
    <ul
      id="products"
      tabIndex={-1}
      role="list"
      className={`grid ${GRID_COLUMNS_CLASS} gap-3 outline-none md:gap-4 lg:gap-6`}
    >
      {items.map((item, index) =>
        item.kind === 'product' ? (
          <li key={item.key} className="h-full motion-safe:animate-tile-in">
            <ProductTile
              product={item.product}
              priority={index < eagerCount}
              actions={<AddToCartButton productTitle={item.product.title} />}
            />
          </li>
        ) : (
          <li key={item.key} className="col-span-full">
            <RichBlockRenderer block={item.block} />
          </li>
        ),
      )}
    </ul>
  );
}
