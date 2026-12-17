'use client';

import { createContext } from 'react';

export const LiveRegionContext = createContext<(message: string) => void>(() => {});
