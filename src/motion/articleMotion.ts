import { animateTitle, chooseTitleMotion, measureTitle, viewportBounds } from './articleTitle';
import { motion } from './tokens';

function titleIn(root: HTMLElement, path: string, reading: boolean) {
  if (reading) return root.querySelector<HTMLElement>('.article-reader h1');
  return Array.from(root.querySelectorAll<HTMLElement>('[data-post-path]'))
    .find(node => node.dataset.postPath === path) ?? null;
}

function layer(className: string) {
  const div = document.createElement('div');
  div.className = className;
  div.inert = true;
  div.setAttribute('aria-hidden', 'true');
  return div;
}

// Only retain the visible part of the departing page. In particular, don't
// mount another reader, restart recordings or request offscreen photographs.
function visibleContent(main: HTMLElement, reading: boolean) {
  const copy = layer('blog-main motion-previous');
  const article = reading && main.querySelector<HTMLElement>('.article-reader');
  const source = article || main;
  const parent = article ? layer('content-page article-reader') : copy;
  if (article) copy.append(parent);
  for (const child of source.children) {
    if (!(child instanceof HTMLElement)) continue;
    const rect = child.getBoundingClientRect();
    if (!rect.height || rect.bottom <= 0 || rect.top >= window.innerHeight) continue;
    const block = child.cloneNode(true) as HTMLElement;
    Object.assign(block.style, {
      position: 'absolute', margin: '0', top: rect.top + 'px', left: rect.left + 'px',
      width: rect.width + 'px', height: rect.height + 'px',
    });
    parent.append(block);
  }
  copy.querySelectorAll('audio,video,iframe').forEach(node => node.remove());
  copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  return copy;
}

export type ArticleSnapshot = {
  path: string;
  returning: boolean;
  title?: ReturnType<typeof measureTitle>;
  previous?: HTMLElement;
};

export function captureArticle(main: HTMLElement, path: string, returning: boolean): ArticleSnapshot {
  const snapshot: ArticleSnapshot = { path, returning };
  if (!main.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return snapshot;
  snapshot.title = measureTitle(titleIn(main, path, returning));
  snapshot.previous = visibleContent(main, returning);
  return snapshot;
}

export function playArticleMotion(main: HTMLElement, snapshot: ArticleSnapshot) {
  const { title: from, previous, returning, path } = snapshot;
  const site = main.parentElement;
  if (!previous || !site || !main.animate) return;
  const destination = titleIn(main, path, !returning);
  const to = measureTitle(destination);
  const viewport = viewportBounds();
  const mode = from && to && from.text === to.text
    ? chooseTitleMotion(from.rect, to.rect, viewport) : 'fade';
  const overlay = layer('motion-title-layer');
  const animations: Animation[] = [];
  // Classic scrollbars queue a resize when the route changes height. The
  // destination already includes that change by the time the event arrives.
  const checkViewport = () => {
    const current = viewportBounds();
    if (current.left !== viewport.left || current.right !== viewport.right ||
      current.top !== viewport.top || current.bottom !== viewport.bottom) cleanup();
  };
  const cleanup = () => {
    window.removeEventListener('resize', checkViewport);
    window.visualViewport?.removeEventListener('resize', checkViewport);
    previous.remove();
    overlay.remove();
    animations.forEach(animation => animation.cancel());
    animations.length = 0;
  };
  try {
    site.append(previous);
    const shared = mode === 'shared';
    const duration = shared ? (returning ? 285 : 315) : motion.duration.standard;
    const oldTitle = titleIn(previous, path, returning);
    if (from && to && destination && oldTitle && mode !== 'fade') {
      if (shared) {
        site.append(overlay);
        oldTitle.style.visibility = 'hidden';
        animations.push(destination.animate([{ opacity: 0 }, { opacity: 0 }], { duration }));
        animateTitle(overlay, from, to, duration);
      } else {
        // A far-away title only hints at direction, never crosses the viewport.
        const offset = Math.sign(from.rect.top - to.rect.top) * 6;
        const target = returning ? destination.closest('h2') ?? destination.parentElement : destination;
        if (target) animations.push(target.animate([
          { translate: `0 ${offset}px` }, { translate: '0 0' },
        ], { duration, easing: motion.easing.enter }));
      }
    }
    const delay = shared && from && to ? (Math.abs(from.rect.top - to.rect.top) > 60 ? 125 : 75) : 65;
    animations.push(previous.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: shared ? 95 : motion.duration.fast, fill: 'forwards', easing: motion.easing.enter,
    }));
    const enter = main.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: duration - delay, delay, fill: 'backwards', easing: motion.easing.enter,
    });
    animations.push(enter);
    window.addEventListener('resize', checkViewport);
    window.visualViewport?.addEventListener('resize', checkViewport);
    enter.finished.then(cleanup, cleanup);
    return cleanup;
  } catch {
    cleanup();
  }
}
