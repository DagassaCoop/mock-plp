import Image from 'next/image';
import type { ReactNode } from 'react';
import type { ProductCard } from '../model/types';
import { Rating } from './Rating';

type ProductTileProps = {
  product: ProductCard;
  actions?: ReactNode;
  priority?: boolean;
};

const priceFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function ProductTile({ product, actions, priority = false }: ProductTileProps) {
  return (
    <article
      data-product-id={product.id}
      className="flex h-full flex-col gap-2 rounded-xl border border-border bg-surface p-3 hover:shadow-md motion-safe:transition-shadow motion-safe:duration-200"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-muted">
        <Image
          src={product.image}
          alt={product.title}
          fill
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          className="object-contain p-4"
        />
      </div>
      <h3 className="line-clamp-2 text-sm font-medium text-fg md:text-base">{product.title}</h3>
      <Rating rate={product.rating.rate} count={product.rating.count} />
      <p className="text-base font-bold text-fg tabular-nums md:text-lg">
        {priceFormatter.format(product.price)}
      </p>
      <div className="mt-auto pt-1">{actions}</div>
    </article>
  );
}
