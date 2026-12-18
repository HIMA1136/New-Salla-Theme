import { useEffect, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { dropdownValue } from '../../lib/blockData';

/**
 * Storefront polish driven by merchant settings, mounted once at `body:end`:
 * card hover lift, scroll-progress bar and back-to-top button. Scroll-reveal is
 * pure CSS (`animation-timeline: view()`, effects.scss) so no script touches
 * the blocks React is hydrating. Everything is opt-out in the theme editor and is
 * switched off for visitors who prefer reduced motion.
 */
export function ThemeEffects() {
  const { theme } = useTwilight();
  const s = (theme?.settings ?? {}) as Record<string, unknown>;
  const motion = useMotionAllowed();

  const reveal = s.enable_scroll_animations !== false && motion;
  const style = dropdownValue(s.animation_style, 'fade-up');
  const hover = s.card_hover_effect !== false && motion;

  // Settings reach CSS through attributes on <html> (React does not manage these).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.cardHover = hover ? 'on' : 'off';
    root.dataset.reveal = reveal ? style : 'off';
  }, [hover, reveal, style]);

  const showTop = s.enable_back_to_top !== false;
  const showProgress = s.enable_scroll_progress === true;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!showTop && !showProgress) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [showTop, showProgress]);

  return (
    <>
      {showProgress && (
        <div className="scroll-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
      )}
      {showTop && (
        <button
          type="button"
          className={`back-to-top${progress > 0.12 ? ' is-visible' : ''}`}
          aria-label="Back to top"
          tabIndex={progress > 0.12 ? 0 : -1}
          onClick={() => window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' })}
        >
          <i className="sicon-arrow-up" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
