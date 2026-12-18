import { useEffect, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import { dropdownValue } from '../../lib/blockData';

/**
 * Storefront polish driven by merchant settings, mounted once at `body:end`:
 * scroll-reveal for home blocks, card hover lift, scroll-progress bar and
 * back-to-top button. Everything is opt-out in the theme editor and is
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

  // Tag each home block and reveal it as it scrolls into view.
  useEffect(() => {
    if (!reveal || !('IntersectionObserver' in window)) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.revealState = 'in';
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>('.s-block, .hero, .marquee').forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // Blocks already on screen at load stay put: no flash, no layout shift.
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
          el.dataset.revealState = 'in';
          return;
        }
        el.dataset.revealState = 'out';
        io.observe(el);
      });
    };
    scan();
    // Lazy blocks mount later while scrolling; pick them up too.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [reveal]);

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
