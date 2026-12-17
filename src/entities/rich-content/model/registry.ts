import type { ComponentType } from 'react';
import { PromoBanner } from '../ui/blocks/PromoBanner';
import type { RichBlock } from './types';

export const richBlockRegistry: {
  [K in RichBlock['type']]: ComponentType<Extract<RichBlock, { type: K }>['props']>;
} = {
  promoBanner: PromoBanner,
};
