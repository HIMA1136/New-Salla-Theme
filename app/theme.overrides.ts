/**
 * Swap any theme block for your own, without editing the router.
 * Loaded before blocks are registered (see app/router.tsx).
 *
 *   import { overrideBlock } from './lib/blockRegistry';
 *   import { MyHero } from './components/custom/MyHero';
 *   overrideBlock('hero-banner', MyHero);
 *
 * A block with a `view_style` can be overridden per style: `overrideBlock('hero-banner:style2', X)`.
 */
export {};
