import { contentTop } from '../utils/contentTop';
import { motion } from './tokens';

type Box = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>;
export type TitleMotion = 'shared' | 'short' | 'fade';

export function chooseTitleMotion(from: Box | undefined, to: Box | undefined, viewport: Box): TitleMotion {
  const visible = (r: Box) => r.left >= viewport.left && r.top >= viewport.top &&
    r.right <= viewport.right && r.bottom <= viewport.bottom && r.right > r.left && r.bottom > r.top;
  if (!from || !to || !visible(from) || !visible(to)) return 'fade';
  const distance = Math.hypot(to.left - from.left, to.top - from.top);
  return distance <= Math.min(200, (viewport.bottom - viewport.top) * .3) ? 'shared' : 'short';
}

export function viewportBounds(): Box {
  const view = window.visualViewport;
  const left = view?.offsetLeft ?? 0;
  const top = view?.offsetTop ?? 0;
  return {
    left, top: Math.max(top, contentTop()),
    right: left + (view?.width ?? document.documentElement.clientWidth),
    bottom: top + (view?.height ?? document.documentElement.clientHeight),
  };
}

export function measureTitle(node: HTMLElement | null) {
  const text = node?.firstChild;
  if (!node || !text || text.nodeType !== Node.TEXT_NODE || node.childNodes.length !== 1) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  // Measure the text, not the heading's full-width block.
  const rect = range.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const style = getComputedStyle(node);
  const chars = [];
  let index = 0;
  let line = 0;
  let previousY = rect.top;
  for (const value of text.textContent ?? '') {
    range.setStart(text, index);
    index += value.length;
    range.setEnd(text, index);
    const r = range.getBoundingClientRect();
    const y = r.top + r.height / 2;
    if (chars.length && Math.abs(y - previousY) > 2) line++;
    chars.push({ value, x: r.left, right: r.right, y, line });
    previousY = y;
  }
  if (!chars.length) return;
  return {
    chars, rect, text: text.textContent, size: parseFloat(style.fontSize),
    color: style.color, weight: style.fontWeight, tracking: style.letterSpacing,
  };
}

type Title = NonNullable<ReturnType<typeof measureTitle>>;
type Run = { x: number; y: number; width: number };

function run(title: Title, start: number, end: number): Run {
  const { x, y } = title.chars[start];
  return { x, y, width: title.chars[end - 1].right - x };
}

function project(pos: Run, origin: Title, target: Title): Run {
  const a = origin.chars[0], b = target.chars[0];
  const scale = target.size / origin.size;
  return { x: b.x + (pos.x - a.x) * scale, y: b.y + (pos.y - a.y) * scale, width: pos.width * scale };
}

// Split only at a line break in either layout. A reflowed tail dissolves on
// its own line instead of moving horizontally across the rest of the title.
export function animateTitle(layer: HTMLElement, a: Title, b: Title, duration: number) {
  const large = a.size > b.size ? a : b;
  const pieces: { node: HTMLSpanElement; from: Run; to: Run; fade?: 'in' | 'out' }[] = [];
  for (let start = 0, end; start < a.chars.length; start = end) {
    end = start + 1;
    while (end < a.chars.length && a.chars[end].line === a.chars[start].line &&
      b.chars[end].line === b.chars[start].line) end++;
    const label = a.chars.slice(start, end).map(c => c.value).join('');
    const add = (from: Run, to: Run, fade?: 'in' | 'out') => {
      const node = document.createElement('span');
      node.textContent = label;
      node.className = 'motion-title-run';
      node.style.fontSize = large.size + 'px';
      node.style.letterSpacing = large.tracking;
      node.style.fontWeight = large.weight;
      layer.append(node);
      pieces.push({ node, from, to, fade });
    };
    const from = run(a, start, end), to = run(b, start, end);
    const columnShift = (from.x - a.rect.left) / a.size - (to.x - b.rect.left) / b.size;
    if (a.chars[start].line === b.chars[start].line && Math.abs(columnShift) < 2) {
      add(from, to);
    } else {
      add(from, project(from, a, b), 'out');
      add(project(to, b, a), to, 'in');
    }
  }
  const range = document.createRange();
  const frames = pieces.map(({ node, from, to }) => {
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    const pose = (part: Run) => {
      const scale = part.width / Math.max(1, r.width);
      return `translate(${part.x}px, ${part.y - (r.top + r.height / 2) * scale}px) scale(${scale})`;
    };
    return [
      { transform: pose(from), color: a.color, fontWeight: a.weight },
      { transform: pose(to), color: b.color, fontWeight: b.weight },
    ];
  });
  pieces.forEach(({ node, fade }, i) => {
    node.animate(frames[i], { duration, easing: motion.easing.enter, fill: 'both' });
    if (fade === 'out') node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * .26, fill: 'both' });
    if (fade === 'in') node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * .34, delay: duration * .26, fill: 'both' });
  });
}
