import type { ReactNode } from 'react';
import type { ProductCard } from '../model/types';

type ProductTileProps = {
  product: ProductCard;
  actions?: ReactNode;
  priority?: boolean;
};

export function ProductTile({ product, actions }: ProductTileProps) {
  return (
    <article className="flex h-full flex-col gap-2 rounded-xl border border-border p-3">
      <h3 className="line-clamp-2 text-sm font-medium md:text-base">{product.title}</h3>
      {actions}
    </article>
  );
}
