import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { dropdownValue } from '../../lib/blockData';

/** Defaults of `identity.colors.fields` in twilight.json: a colour equal to its default emits nothing, so an untouched store keeps today's look. */
const DEFAULTS = {
  accent: '#f59e0b',
  page_bg: '#ffffff',
  card_bg: '#ffffff',
  heading_color: '#231f1e',
  text_color: '#7c8082',
} as const;

const CORNERS: Record<string, string> = { soft: '16px', sharp: '6px', round: '28px' };

const HEX = /^#[0-9a-f]{3,8}$/i;
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/**
 * Turns the merchant's colour scheme (`color_scheme`) and corner style into CSS.
 * Rendered by `ThemeLayout`, so it is in the server HTML: no flash of the old
 * colours, and nothing moves because only colours and radii change.
 */
export function ColorSchemeStyle() {
  const { theme } = useTwilight();
  const settings = (theme?.settings ?? {}) as Record<string, unknown>;
  const scheme = (settings.color_scheme ?? {}) as Record<string, unknown>;

  const get = (id: keyof typeof DEFAULTS) => {
    const v = scheme[id];
    return typeof v === 'string' && HEX.test(v) ? v : DEFAULTS[id];
  };
  const accent = get('accent');
  const pageBg = get('page_bg');
  const cardBg = get('card_bg');
  const heading = get('heading_color');
  const text = get('text_color');
  const radius = CORNERS[dropdownValue(settings.corner_style, 'soft')] ?? CORNERS.soft;

  const css: string[] = [`:root{--accent:${accent};--ui-radius:${radius};--s-radius:${radius}}`];
  if (!same(pageBg, DEFAULTS.page_bg)) css.push(`body{background-color:${pageBg}}`);
  if (!same(cardBg, DEFAULTS.card_bg))
    css.push(
      `:root{--card-bg:${cardBg}}.s-product-card-entry,.faq__item,.trust__item{background-color:${cardBg}}`
    );
  if (!same(heading, DEFAULTS.heading_color))
    css.push(`main :is(h1,h2,h3),.s-product-card-content-title a{color:${heading}}`);
  if (!same(text, DEFAULTS.text_color)) css.push(`:root{--color-text:${text}}body{color:${text}}`);

  return <style id="theme-scheme" dangerouslySetInnerHTML={{ __html: css.join('') }} />;
}
