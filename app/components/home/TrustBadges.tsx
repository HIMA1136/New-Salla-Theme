import { memo } from 'react';
import { itemField } from '../../lib/blockData';

interface Props {
  data: { title?: string; items?: Record<string, unknown>[]; [key: string]: unknown };
}

/** `trust-badges` — icon + title + text row (shipping, returns, secure payment …). */
export const TrustBadges = memo(function TrustBadges({ data }: Props) {
  const items = data.items ?? [];
  if (!items.length) return null;
  return (
    <div className="container">
      {data.title && (
        <div className="s-block__title">
          <div className="right-side">
            <h2>{data.title}</h2>
          </div>
        </div>
      )}
      <ul className="trust">
        {items.map((item, i) => {
          const icon = itemField(item, 'items', 'icon');
          const title = itemField(item, 'items', 'title');
          const text = itemField(item, 'items', 'text');
          return (
            <li key={i} className="trust__item">
              {icon && <i className={`trust__icon ${icon}`} aria-hidden="true" />}
              <div>
                {title && <h3 className="trust__title">{title}</h3>}
                {text && <p className="trust__text">{text}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
});
