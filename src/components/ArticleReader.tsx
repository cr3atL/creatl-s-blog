import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import ArticleHeader from './ArticleHeader';
import { OrangeMark } from './CallingCardArt';
import { contentTop } from '../utils/contentTop';
import '../styles/pages/article.css';

export type ReferenceEntry = { title: string; text: string; photo?: string };
type ReaderProps = {
  date: string;
  children: ReactNode;
  initialReference?: string;
  lookup?: (id: string) => ReferenceEntry | undefined;
};

const InlinePreview = createContext<{ activeId?: string; entry?: ReferenceEntry } | null>(null);

function PreviewPhoto({ src }: { src: string }) {
  return <img className="reading-photo" src={src} alt="" onError={event => { event.currentTarget.hidden = true; }} />;
}

function WordNote({ id, href, entry }: { id: string; href: string; entry: ReferenceEntry }) {
  const note = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const panel = note.current!;
    const body = panel.querySelector<HTMLElement>('.reading-popover-body')!;
    const term = panel.parentElement!;
    const article = term.closest('article')!;
    function align() {
      const word = term.getBoundingClientRect();
      const center = word.left + word.width / 2;
      const width = panel.offsetWidth;
      const left = Math.max(12, Math.min(center - width / 2, document.documentElement.clientWidth - width - 12));
      panel.style.left = left - word.left + 'px';
      panel.style.setProperty('--word-center', center - left + 'px');

      // Prefer the space above the word. Keep the word tappable even in landscape.
      const above = word.top - contentTop() - 16;
      const below = window.innerHeight - word.bottom - 16;
      const flip = above < body.scrollHeight && below > above;
      panel.classList.toggle('is-below', flip);
      panel.style.maxHeight = Math.max(0, flip ? below : above) + 'px';
    }
    align();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(align);
    observer?.observe(article);
    observer?.observe(panel);
    window.addEventListener('resize', align);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', align);
    };
  }, []);

  return <span className="reading-popover" ref={note}>
    <span className="reading-popover-body">
      <a className="reading-word-note" id={id} href={href} target="_blank" rel="noopener noreferrer"
        aria-describedby={id + '-text'}>
        {entry.photo && <PreviewPhoto src={entry.photo} />}
        {entry.title}<span aria-hidden="true"> ↗</span>
      </a>
      <span id={id + '-text'} className="reading-popover-text">{entry.text}</span>
    </span>
  </span>;
}

export function ArticleReference({ href, reference, children }: { href: string; reference: string; children: ReactNode }) {
  const preview = useContext(InlinePreview);
  const id = useId();
  const entry = preview?.activeId === id ? preview.entry : undefined;
  const noteId = id + '-note';
  // Keep the source and its annotation adjacent in the tab order.
  return <span className={preview ? 'reading-term' : undefined}>
    <a id={id} href={href} data-reference={reference} target={href.startsWith('#') ? undefined : '_blank'} rel="noopener noreferrer"
      aria-expanded={preview ? Boolean(entry) : undefined} aria-describedby={entry ? noteId : undefined}>{children}</a>
    {entry && <WordNote id={noteId} href={href} entry={entry} />}
  </span>;
}

function ReadingProgress({ completed }: { completed: RefObject<boolean> }) {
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
      if (rounded === '100' && !completed.current) {
        completed.current = true;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          bar.dataset.celebrate = '';
        }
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
  }, [completed]);

  return <div className="reading-track" role="progressbar" aria-label="阅读进度" ref={track}
    onAnimationEnd={event => {
      if (event.animationName === 'reading-finish') delete event.currentTarget.dataset.celebrate;
    }}>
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
    <div id={id} key={link.href}>
      <h2><a href={link.href} target="_blank" rel="noopener noreferrer">
        {entry.title}<span aria-hidden="true"> ↗</span>
        {entry.photo && <PreviewPhoto src={entry.photo} />}
      </a></h2>
      <p>{entry.text}</p>
    </div>
  </aside>;
}

export default function ArticleReader({ date, children, initialReference, lookup }: ReaderProps) {
  const article = useRef<HTMLElement>(null);
  const completed = useRef(false);
  const [wide, setWide] = useState(false);
  const [link, select] = useState<HTMLAnchorElement | null>(null);

  useLayoutEffect(() => {
    if (!window.matchMedia) return;
    const desktop = window.matchMedia('(min-width: 1180px) and (hover: hover)');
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
      if (document.activeElement?.closest('.reading-note, .reading-word-note')) link?.focus({ preventScroll: true });
      select(null);
    }
    function outside(event: globalThis.MouseEvent) {
      if (!(event.target instanceof Element) || !event.target.closest('.reading-popover, a[data-reference]')) select(null);
    }
    document.addEventListener('keydown', dismiss);
    if (!wide) document.addEventListener('click', outside);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('click', outside);
    };
  }, [link, wide]);

  function preview(target: EventTarget) {
    if (!wide || !lookup || !(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>('a[data-reference]');
    if (anchor) select(anchor);
  }
  function toggle(event: MouseEvent<HTMLElement>) {
    if (wide || !lookup || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>('a[data-reference]');
    if (!anchor?.dataset.reference || !lookup(anchor.dataset.reference)) return;
    event.preventDefault();
    select(link === anchor ? null : anchor);
  }

  const entry = link?.dataset.reference ? lookup?.(link.dataset.reference) : undefined;
  return <div className="reading-layout">
    <article ref={article} className="content-page article-reader" data-motion-section
      id="article-top" lang="zh-CN" onClick={toggle} onMouseOver={event => preview(event.target)} onFocus={event => preview(event.target)}>
      <ArticleHeader date={date} />
      <InlinePreview.Provider value={wide ? null : { activeId: link?.id, entry }}>
        {children}
      </InlinePreview.Provider>
    </article>
    {wide && <ReadingProgress completed={completed} />}
    {wide && link && entry && <MarginalNote link={link} entry={entry} />}
  </div>;
}
