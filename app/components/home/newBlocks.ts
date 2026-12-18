import { defineBlock } from '../../lib/blockRegistry';
import { AnnouncementMarquee } from './AnnouncementMarquee';
import { HeroBanner } from './HeroBanner';
import { CountdownOffer } from './CountdownOffer';
import { TrustBadges } from './TrustBadges';
import { FaqAccordion } from './FaqAccordion';

// Heights match the CSS minimums so the page does not move when a block appears.
defineBlock({
  key: 'announcement-marquee',
  component: AnnouncementMarquee,
  config: { className: 's-block s-block--marquee', height: '44px' },
});
defineBlock({
  key: 'hero-banner',
  component: HeroBanner,
  config: { className: 's-block s-block--hero', height: 'clamp(320px, 42vw, 560px)' },
});
defineBlock({
  key: 'countdown-offer',
  component: CountdownOffer,
  config: { className: 's-block s-block--countdown', height: '150px' },
});
defineBlock({
  key: 'trust-badges',
  component: TrustBadges,
  config: { className: 's-block s-block--trust', height: '110px' },
});
defineBlock({
  key: 'faq-accordion',
  component: FaqAccordion,
  config: { className: 's-block s-block--faq', height: '320px' },
});
