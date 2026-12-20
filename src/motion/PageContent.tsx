import { Component, useRef, type ReactNode, type RefObject } from 'react';
import { useLocation, useNavigationType, type Location, type NavigationType } from 'react-router-dom';
import { captureArticle, type ArticleSnapshot } from './articleMotion';
import usePageMotion from './usePageMotion';

type PageProps = { children: ReactNode; className: string };
type FrameProps = PageProps & {
  location: Location;
  navigation: NavigationType;
  main: RefObject<HTMLElement | null>;
  pending: RefObject<ArticleSnapshot | null>;
};

const pathOf = ({ pathname }: Location) => pathname.toLowerCase().replace(/\/+$/, '').replace(/^\/home$/, '') || '/';
const isList = (path: string) => ['/', '/article', '/archive'].includes(path);
const isPost = (path: string) => /^\/article\/[^/]+$/.test(path);
type Position = { path: string; y: number; expanded: number[] };
type Departure = { position: Position; article: ArticleSnapshot | null };

// Read the outgoing DOM before React replaces it. Both sides of the measurement
// stay inside Suspense, so loading a lazy route never consumes the snapshot.
class PageFrame extends Component<FrameProps> {
  private positions = new Map<string, Position>();
  private origins = new Map<string, Position>();
  private initialRestoration = window.history.scrollRestoration;

  private setRestoration() {
    if (!this.initialRestoration) return;
    const path = pathOf(this.props.location);
    window.history.scrollRestoration = isList(path) || isPost(path) ? 'manual' : this.initialRestoration;
  }

  componentDidMount() {
    this.setRestoration();
  }

  componentWillUnmount() {
    if (this.initialRestoration) window.history.scrollRestoration = this.initialRestoration;
  }

  getSnapshotBeforeUpdate(prev: FrameProps): Departure | null {
    const { location, main } = this.props;
    if (prev.location.pathname === location.pathname || !main.current) return null;
    const path = pathOf(prev.location);
    const next = pathOf(location);
    const expanded = Array.from(main.current.querySelectorAll<HTMLDetailsElement>('.blog-archive details'))
      .flatMap((node, index) => node.open ? [index] : []);
    const position = { path, y: window.scrollY, expanded };
    const returning = isPost(path) && isList(next);
    const opening = isList(path) && isPost(next);
    const article = !location.hash && (returning || opening)
      ? captureArticle(main.current, returning ? path : next, returning)
      : null;
    return { position, article };
  }

  componentDidUpdate(prev: FrameProps, _state: unknown, departure: Departure | null) {
    const { location, main, pending, navigation } = this.props;
    if (prev.location === location) return;
    this.setRestoration();
    if (!departure || !main.current) return;
    const { position, article } = departure;
    const path = pathOf(location);
    if (isList(position.path) || isPost(position.path)) this.positions.set(prev.location.key, position);
    if (navigation !== 'POP' && isList(position.path) && isPost(path)) {
      this.origins.set(location.key, position);
    }
    const saved = navigation === 'POP' ? this.positions.get(location.key) : this.origins.get(prev.location.key);
    const restore = saved?.path === path ? saved : undefined;
    if (!location.hash) {
      if (restore && path === '/archive') {
        main.current.querySelectorAll<HTMLDetailsElement>('.blog-archive details')
          .forEach((node, index) => { node.open = restore.expanded.includes(index); });
      }
      if (restore || navigation !== 'POP') window.scrollTo(0, restore?.y ?? 0);
    }
    main.current.toggleAttribute('data-article-return', !!article?.returning);
    pending.current = article;
  }

  render() {
    const { main, className, children } = this.props;
    return <main ref={main} id="main-content" tabIndex={-1} className={className}>{children}</main>;
  }
}

export default function PageContent(props: PageProps) {
  const location = useLocation();
  const navigation = useNavigationType();
  const main = useRef<HTMLElement>(null);
  const pending = useRef<ArticleSnapshot | null>(null);
  usePageMotion(main, location.pathname, pending);
  return <PageFrame {...props} main={main} pending={pending} location={location} navigation={navigation} />;
}
