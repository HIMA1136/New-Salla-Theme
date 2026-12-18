import { memo } from 'react';
import { itemField, safeColor } from '../../lib/blockData';

interface Props {
  data: {
    items?: Record<string, unknown>[];
    background_color?: string;
    text_color?: string;
    speed?: number;
    pause_on_hover?: boolean;
    [key: string]: unknown;
  };
}

/** `announcement-marquee` — endless scrolling promo strip (CSS only, respects reduced motion). */
export const AnnouncementMarquee = memo(function AnnouncementMarquee({ data }: Props) {
  const texts = (data.items ?? [])
    .map((i) => itemField(i, 'items', 'text'))
    .filter((t): t is string => Boolean(t));
  if (!texts.length) return null;

  const speed = Math.min(Math.max(Number(data.speed) || 30, 8), 120);
  const style = {
    '--marquee-duration': `${speed}s`,
    background: safeColor(data.background_color, 'var(--color-primary)'),
    color: safeColor(data.text_color, 'var(--color-primary-reverse, #fff)'),
  } as React.CSSProperties;

  // Two identical tracks make the loop seamless; the second is hidden from assistive tech.
  const track = (hidden: boolean) => (
    <ul className="marquee__track" aria-hidden={hidden || undefined}>
      {texts.map((text, i) => (
        <li key={i} className="marquee__item">
          {text}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={`marquee${data.pause_on_hover === false ? '' : ' marquee--pause'}`}
      style={style}
      role="region"
      aria-label="Announcements"
    >
      {track(false)}
      {track(true)}
    </div>
  );
});
