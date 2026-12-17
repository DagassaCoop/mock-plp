'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import type { ReactNode } from 'react';
import { getQueryClient } from '@/shared/api';
import { LiveRegionProvider } from '@/shared/ui';

type ProvidersProps = { children: ReactNode };

export function Providers({ children }: ProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <NuqsAdapter>
      <QueryClientProvider client={queryClient}>
        <LiveRegionProvider>{children}</LiveRegionProvider>
      </QueryClientProvider>
    </NuqsAdapter>
  );
}
