import { memo, useEffect, useState } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { safeColor } from '../../lib/blockData';

interface Props {
  data: {
    title?: string;
    description?: string;
    end_date?: string;
    button_text?: string;
    button_url?: string;
    background_color?: string;
    text_color?: string;
    hide_when_ended?: boolean;
    [key: string]: unknown;
  };
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** `countdown-offer` — live timer to the merchant's end date; renders after hydration to avoid a server/client mismatch. */
export const CountdownOffer = memo(function CountdownOffer({ data }: Props) {
  const { t } = useTranslation();
  const end = data.end_date ? new Date(data.end_date).getTime() : NaN;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (Number.isNaN(end)) return null;
  const remaining = now === null ? end - Date.now() : end - now;
  const ended = remaining <= 0;
  if (ended && data.hide_when_ended !== false && now !== null) return null;

  const p = parts(remaining);
  const cells: [number, string, string][] = [
    [p.days, t('blocks.countdown.days', 'Days'), 'd'],
    [p.hours, t('blocks.countdown.hours', 'Hours'), 'h'],
    [p.minutes, t('blocks.countdown.minutes', 'Minutes'), 'm'],
    [p.seconds, t('blocks.countdown.seconds', 'Seconds'), 's'],
  ];

  return (
    <div className="container">
      <div
        className="countdown"
        style={{
          background: safeColor(data.background_color, 'var(--color-primary)'),
          color: safeColor(data.text_color, 'var(--color-primary-reverse, #fff)'),
        }}
      >
        <div className="countdown__text">
          {data.title && <h2 className="countdown__title">{data.title}</h2>}
          {data.description && <p className="countdown__desc">{data.description}</p>}
        </div>
        <div className="countdown__cells" role="timer" aria-live="off">
          {cells.map(([value, label, key]) => (
            <div key={key} className="countdown__cell">
              <strong>{now === null ? '--' : String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        {data.button_text && (
          <Link to={data.button_url || '/'} className="countdown__btn">
            {data.button_text}
          </Link>
        )}
      </div>
    </div>
  );
});
