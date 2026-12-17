import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import ArticleHeader from './ArticleHeader';
import { OrangeMark } from './CallingCardArt';
import '../styles/pages/content-pages.css';
import '../styles/pages/article.css';

export type ReferenceEntry = { title: string; text: string };
type ReaderProps = {
  date: string;
  children: ReactNode;
  initialReference?: string;
  lookup?: (id: string) => ReferenceEntry | undefined;
};

function ReadingProgress() {
  const track = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const bar = track.current!;
    const value = label.current!;
    let frame = 0;
    function update() {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      bar.hidden = distance <= 0;
      if (distance <= 0) return;
      const percent = Math.max(0, Math.min(100, window.scrollY / distance * 100));
      bar.style.setProperty('--read', percent + '%');
      const rounded = Math.round(percent).toString();
      if (bar.getAttribute('aria-valuenow') !== rounded) {
        bar.setAttribute('aria-valuenow', rounded);
        value.textContent = rounded + '%';
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return <div className="reading-track" role="progressbar" aria-label="阅读进度" ref={track}>
    <div className="reading-marker"><span ref={label} /><OrangeMark /></div>
  </div>;
}

function MarginalNote({ link, entry }: { link: HTMLAnchorElement; entry: ReferenceEntry }) {
  const id = useId();
  const note = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const panel = note.current!;
    const article = link.closest('article')!;
    link.setAttribute('aria-describedby', id);
    function position() {
      const roomBelow = window.innerHeight - link.getBoundingClientRect().top - 24;
      const adjustment = Math.min(0, roomBelow - panel.offsetHeight);
      const top = Math.min(link.offsetTop + adjustment, article.offsetHeight - panel.offsetHeight);
      panel.style.top = Math.max(0, top - 2) + 'px';
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(article);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      link.removeAttribute('aria-describedby');
    };
  }, [link, id]);

  const term = link.textContent?.trim();
  return <aside className="reading-note" ref={note} aria-label="词条旁注">
    {term !== entry.title && <span className="reading-key">{term}</span>}
    <div id={id} key={link.hash}>
      <h2><a href={link.href} target="_blank" rel="noopener noreferrer">{entry.title}<span aria-hidden="true"> ↗</span></a></h2>
      <p>{entry.text}</p>
    </div>
  </aside>;
}

export default function ArticleReader({ date, children, initialReference, lookup }: ReaderProps) {
  const article = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(false);
  const [link, select] = useState<HTMLAnchorElement | null>(null);

  useLayoutEffect(() => {
    if (!window.matchMedia) return;
    const desktop = window.matchMedia('(min-width: 1180px)');
    function update() {
      setWide(desktop.matches);
      const initial = desktop.matches && initialReference
        ? article.current?.querySelector<HTMLAnchorElement>(`a[data-reference="${initialReference}"]`)
        : null;
      select(initial ?? null);
    }
    update();
    desktop.addEventListener('change', update);
    return () => desktop.removeEventListener('change', update);
  }, [initialReference]);

  useEffect(() => {
    if (!link) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (document.activeElement?.closest('.reading-note')) link?.focus({ preventScroll: true });
      select(null);
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [link]);

  function preview(target: EventTarget) {
    if (!wide || !lookup || !(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>('a[data-reference]');
    if (anchor) select(anchor);
  }
  const entry = link?.dataset.reference && lookup?.(link.dataset.reference);
  return <div className="reading-layout">
    <article ref={article} className="content-page content-page--narrow article-reader" data-motion-section
      id="article-top" lang="zh-CN" onMouseOver={event => preview(event.target)} onFocus={event => preview(event.target)}>
      <ArticleHeader date={date} />
      {children}
    </article>
    {wide && <ReadingProgress />}
    {wide && link && entry && <MarginalNote link={link} entry={entry} />}
  </div>;
}
