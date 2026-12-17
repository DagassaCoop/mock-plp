'use client';

import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { LiveRegionContext } from './LiveRegionContext';

type LiveRegionProviderProps = { children: ReactNode };

export function LiveRegionProvider({ children }: LiveRegionProviderProps) {
  const [message, setMessage] = useState('');

  const announce = useCallback((next: string) => {
    setMessage('');
    setTimeout(() => setMessage(next), 50);
  }, []);

  return (
    <LiveRegionContext.Provider value={announce}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {message}
      </div>
    </LiveRegionContext.Provider>
  );
}
