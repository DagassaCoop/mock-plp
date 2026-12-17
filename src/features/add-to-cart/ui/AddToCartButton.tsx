'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, useAnnounce } from '@/shared/ui';

type AddToCartButtonProps = { productTitle: string };

const CONFIRMATION_MS = 1500;

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
      <path
        d="M4 10.5l4 4 8-9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AddToCartButton({ productTitle }: AddToCartButtonProps) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const announce = useAnnounce();

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  function handleClick() {
    clearTimer();
    setAdded(true);
    announce(`Added ${productTitle} to cart`);
    timer.current = setTimeout(() => setAdded(false), CONFIRMATION_MS);
  }

  return (
    <Button
      className={added ? 'w-full bg-success! hover:bg-success!' : 'w-full'}
      onClick={handleClick}
    >
      {added ? (
        <>
          <CheckIcon />
          Added
        </>
      ) : (
        'Add to cart'
      )}
      <span className="sr-only">: {productTitle}</span>
    </Button>
  );
}
