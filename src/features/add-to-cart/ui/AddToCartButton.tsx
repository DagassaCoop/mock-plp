import { Button } from '@/shared/ui';

type AddToCartButtonProps = { productTitle: string };

export function AddToCartButton({ productTitle }: AddToCartButtonProps) {
  return (
    <Button className="mt-auto w-full" aria-label={`Add ${productTitle} to cart`}>
      Add to cart
    </Button>
  );
}
