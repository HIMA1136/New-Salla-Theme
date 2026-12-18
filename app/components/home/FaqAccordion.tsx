import { memo } from 'react';
import { itemField } from '../../lib/blockData';

interface Props {
  data: { title?: string; items?: Record<string, unknown>[]; [key: string]: unknown };
}

/** `faq-accordion` — questions as native `<details>` (keyboard + screen-reader friendly, no JS). */
export const FaqAccordion = memo(function FaqAccordion({ data }: Props) {
  const items = (data.items ?? []).filter((i) => itemField(i, 'items', 'question'));
  if (!items.length) return null;
  // FAQPage structured data makes the answers eligible for rich results in Google.
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: itemField(item, 'items', 'question'),
      acceptedAnswer: { '@type': 'Answer', text: itemField(item, 'items', 'answer') ?? '' },
    })),
  }).replace(/</g, '\\u003c');

  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      {data.title && (
        <div className="s-block__title">
          <div className="right-side">
            <h2>{data.title}</h2>
          </div>
        </div>
      )}
      <div className="faq">
        {items.map((item, i) => (
          <details key={i} className="faq__item">
            <summary className="faq__q">{itemField(item, 'items', 'question')}</summary>
            <div className="faq__a">{itemField(item, 'items', 'answer')}</div>
          </details>
        ))}
      </div>
    </div>
  );
});
