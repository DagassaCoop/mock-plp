export type PromoBannerProps = { title: string; text: string; ctaLabel?: string };

export type RichBlock = { type: 'promoBanner'; props: PromoBannerProps };

export type RichContentSlot = { id: string; afterRow: number; block: RichBlock };
