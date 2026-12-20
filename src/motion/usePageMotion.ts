import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import useReducedMotion from '../hooks/useReducedMotion';
import { motion } from './tokens';
import { playArticleMotion, type ArticleSnapshot } from './articleMotion';

/** Animate only the route body. Query and history state changes are deliberately absent. */
export default function usePageMotion(
  contentRef: RefObject<HTMLElement | null>,
  pathname: string,
  pending?: RefObject<ArticleSnapshot | null>,
) {
  const reducedMotion = useReducedMotion();
  const latestReducedMotion = useRef(reducedMotion);
  latestReducedMotion.current = reducedMotion;
  const active = useRef<Animation[]>([]);
  const articleCleanup = useRef<(() => void) | undefined>(undefined);
  const lastPath = useRef(pathname);

  const cancel = () => {
    articleCleanup.current?.();
    articleCleanup.current = undefined;
    active.current.forEach(animation => animation.cancel());
    active.current = [];
  };

  useLayoutEffect(() => {
    let disposed = false;
    let interrupted = false;
    const previous = lastPath.current;
    lastPath.current = pathname;
    cancel();
    const currentContent = contentRef.current;
    const interrupt = () => { interrupted = true; cancel(); };
    const events = ['pointerdown', 'keydown', 'focusin', 'wheel', 'touchstart'] as const;
    events.forEach(event => currentContent?.addEventListener(event, interrupt, { passive: true }));
    queueMicrotask(() => {
      const content = contentRef.current;
      if (disposed) return;
      const article = pending?.current;
      if (pending) pending.current = null;
      if (interrupted || !content || latestReducedMotion.current) return;
      if (article) {
        articleCleanup.current = playArticleMotion(content, article);
        return;
      }

      const works = (path: string) => /^\/(tools|games)\/?$/i.test(path);
      const switchWorks = works(previous) && works(pathname) && pathname !== previous;
      const sections = Array.from(content.querySelectorAll<HTMLElement>('[data-motion-section]'))
        .filter(section => {
          const parentSection = section.parentElement?.closest('[data-motion-section]');
          return !parentSection || !content.contains(parentSection);
        });
      const targets = sections.length ? sections : [content];
      try {
        for (const [index, target] of targets.entries()) {
          if (typeof target.animate !== 'function') continue;
          if (switchWorks && target.matches('.tools-list')) {
            const x = /^\/games/i.test(pathname) ? 6 : -6;
            active.current.push(target.animate([
              { opacity: .28, transform: `translateX(${x}px)` }, { opacity: 1, transform: 'none' },
            ], { duration: motion.duration.standard, easing: motion.easing.enter }));
            continue;
          }
          if (target.matches('.calling-card')) {
            active.current.push(target.animate([{ opacity: .5 }, { opacity: 1 }], {
              duration: motion.duration.standard, easing: motion.easing.enter,
            }));
            continue;
          }
          active.current.push(target.animate([
            { opacity: 0, transform: `translateY(${motion.distance.page}px)` },
            { opacity: 1, transform: 'none' },
          ], {
            duration: motion.duration.slow,
            delay: Math.min(index * motion.stagger, motion.maxStagger),
            easing: motion.easing.enter,
            fill: 'backwards',
          }));
        }
      } catch {
        // No persistent style is applied: unsupported/failed WAAPI reveals the page.
        cancel();
      }
    });
    return () => {
      disposed = true;
      events.forEach(event => currentContent?.removeEventListener(event, interrupt));
      cancel();
    };
  }, [contentRef, pathname, pending]);

  useLayoutEffect(() => {
    if (reducedMotion) cancel();
  }, [reducedMotion]);
}
