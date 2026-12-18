import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { safeColor } from '../../lib/blockData';

interface Props {
  data: {
    image?: string;
    image_alt?: string;
    title?: string;
    subtitle?: string;
    button_text?: string;
    button_url?: string;
    second_button_text?: string;
    second_button_url?: string;
    overlay?: number;
    text_color?: string;
    align_center?: boolean;
    tall?: boolean;
    in_container?: boolean;
    zoom_effect?: boolean;
    [key: string]: unknown;
  };
}

/** `hero-banner` — full-bleed image with headline, text and up to two call-to-action buttons. */
export const HeroBanner = memo(function HeroBanner({ data }: Props) {
  const { image, title, subtitle, button_text, button_url, second_button_text, second_button_url } =
    data;
  if (!image && !title) return null;

  const overlay = Math.min(Math.max(Number(data.overlay ?? 35), 0), 90) / 100;
  const style = {
    '--hero-overlay': overlay,
    color: safeColor(data.text_color, '#fff'),
  } as React.CSSProperties;
  const bg = image ? (getCdnImageUrl(image, { width: 1920 }) ?? image) : undefined;

  const cls = [
    'hero',
    data.align_center ? 'hero--center' : '',
    data.tall ? 'hero--tall' : '',
    data.zoom_effect !== false ? 'hero--zoom' : '',
    data.in_container ? 'container hero--boxed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cls} style={style}>
      {bg && <img
          className="hero__bg"
          src={bg}
          srcSet={
            image
              ? `${getCdnImageUrl(image, { width: 768 }) ?? image} 768w, ${bg} 1920w`
              : undefined
          }
          sizes="100vw"
          width={1920}
          height={800}
          alt={data.image_alt || data.title || ''}
          // The hero is the largest paint on home: fetch it first, never lazily.
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />}
      <div className="hero__overlay" />
      <div className="hero__content">
        {title && <h2 className="hero__title">{title}</h2>}
        {subtitle && <p className="hero__subtitle">{subtitle}</p>}
        {(button_text || second_button_text) && (
          <div className="hero__actions">
            {button_text && (
              <Link to={button_url || '/'} className="hero__btn hero__btn--solid">
                {button_text}
              </Link>
            )}
            {second_button_text && (
              <Link to={second_button_url || '/'} className="hero__btn hero__btn--ghost">
                {second_button_text}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
