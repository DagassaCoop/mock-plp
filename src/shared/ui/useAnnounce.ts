'use client';

import { useContext } from 'react';
import { LiveRegionContext } from './LiveRegionContext';

export function useAnnounce(): (message: string) => void {
  return useContext(LiveRegionContext);
}
