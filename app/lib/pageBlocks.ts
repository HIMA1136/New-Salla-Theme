/** Pages a merchant can put blocks on, and the engine hook slots at their top and bottom. */
export const PAGE_SLOTS = {
  cart: { top: 'cart:start', bottom: 'cart:end' },
  product: { top: 'product:start', bottom: 'product:end' },
  products: { top: 'product:list.start', bottom: 'product:list.end' },
  blog: { top: 'blog:start', bottom: 'blog:end' },
  brands: { top: 'brands:index.items.start', bottom: 'brands:index.items.end' },
  thankyou: { top: 'thank-you:start', bottom: 'thank-you:end' },
  loyalty: { top: 'loyalty:start', bottom: 'loyalty:end' },
  notfound: { top: 'notfound:start', bottom: 'notfound:end' },
} as const;

export type PageKey = keyof typeof PAGE_SLOTS;
export type PagePosition = 'top' | 'bottom';

/** Block types a page block can be, mapped to the home block each one renders. */
export const PAGE_BLOCK_TYPES = {
  marquee: 'announcement-marquee',
  hero: 'hero-banner',
  countdown: 'countdown-offer',
  trust: 'trust-badges',
  faq: 'faq-accordion',
} as const;

export type PageBlockType = keyof typeof PAGE_BLOCK_TYPES;
