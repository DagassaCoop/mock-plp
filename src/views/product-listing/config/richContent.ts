import type { RichContentSlot } from '@/entities/rich-content';

export const richContentSlots: RichContentSlot[] = [
  {
    id: 'holiday-promo',
    afterRow: 2,
    block: {
      type: 'promoBanner',
      props: {
        title: 'Holiday deals',
        text: 'Up to 30% off selected items.',
        ctaLabel: 'Shop deals',
      },
    },
  },
];
