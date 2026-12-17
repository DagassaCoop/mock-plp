import type { CSSProperties } from 'react';
import { ProductTile } from '@/entities/product';
import { RichBlockRenderer } from '@/entities/rich-content';
import { AddToCartButton } from '@/features/add-to-cart';
import type { GridItem } from '../model/types';

type ProductGridProps = {
  items: GridItem[];
  columns: number;
  busy?: boolean;
};

export function ProductGrid({ items, columns, busy }: ProductGridProps) {
  const style: CSSProperties & { '--columns': number } = { '--columns': columns };

  return (
    <ul
      id="products"
      tabIndex={-1}
      role="list"
      aria-busy={busy}
      style={style}
      className="grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-3 outline-none md:gap-4 lg:gap-6"
    >
      {items.map((item, index) =>
        item.kind === 'product' ? (
          <li key={item.key} className="h-full">
            <ProductTile
              product={item.product}
              priority={index < columns}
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
