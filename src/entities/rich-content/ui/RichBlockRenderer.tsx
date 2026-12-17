import type { ComponentType } from 'react';
import { richBlockRegistry } from '../model/registry';
import type { RichBlock } from '../model/types';

type RichBlockRendererProps = { block: RichBlock };

export function RichBlockRenderer({ block }: RichBlockRendererProps) {
  const Component = richBlockRegistry[block.type] as ComponentType<RichBlock['props']>;
  return <Component {...block.props} />;
}
