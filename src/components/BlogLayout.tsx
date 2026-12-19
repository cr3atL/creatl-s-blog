import { Suspense, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import usePageMotion from '../motion/usePageMotion';
import { OrangeMark } from './CallingCardArt';
import { ChristmasMark, isChristmasSeason } from './ChristmasArt';
import BlogDoodles from './BlogDoodles';
import { getGameByPath } from '../features/song-catalog/config/games';
import { useAppearance } from '../theme/ThemeProvider';
import RouteError from './RouteError';

const links = [
  ['/', '主页'], ['/article', '文章'], ['/archive', '归档'], ['/tools', '作品'], ['/about', '关于'],
] as const;

// Mount the motion hook only once the lazy page has committed.
function PageContent({ children, className }: { children: ReactNode; className: string }) {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  usePageMotion(main, pathname);
  return <main ref={main} id="main-content" tabIndex={-1} className={className}>{children}</main>;
}

export default function BlogLayout({ children }: { children: ReactNode }) {
  const { mode, toggleMode } = useAppearance();
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const [, section, detail] = path.split('/');
  const home = path === '/' || path === '/home';
  const wiki = section === 'wiki';
  const active = home ? '/' : wiki ? '/article' :
    ['games', 'songs', 'randomssiba'].includes(section) ? '/tools' : '/' + section;
  const wide = Boolean(getGameByPath(path));
  const reading = wiki || (section === 'article' && Boolean(detail));
  const mainClass = home ? 'blog-main blog-main--home' : 'blog-main';
  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0, width: 0, ready: false,
  });

  useLayoutEffect(() => {
    if (navigation !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [pathname, hash, navigation]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const current = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current) {
        setIndicator(prev => prev.ready ? { ...prev, ready: false } : prev);
        return;
      }
      const next = { left: current.offsetLeft, width: current.offsetWidth, ready: true };
      setIndicator(prev =>
        prev.left === next.left && prev.width === next.width && prev.ready === next.ready ? prev : next);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);

  return <div className={wide ? 'blog-site blog-site--wide' : 'blog-site'} data-mode={mode}>
    <a className="blog-skip" href="#main-content" onClick={event => {
      // Keep the entry hash when skipping the navigation on a wiki page.
      event.preventDefault();
      document.getElementById('main-content')?.focus();
    }}>跳到正文</a>
    {!wide && !reading && <BlogDoodles />}
    <header className="blog-header">
      <Link to="/" className="blog-brand" aria-label="creatl 主页">
        {isChristmasSeason() ? <ChristmasMark /> : <OrangeMark />}creatl
      </Link>
      <nav ref={navRef} className={indicator.ready ? 'has-indicator' : undefined} aria-label="主导航">
        {links.map(([to, label]) => <Link to={to} key={to} aria-current={active === to ? 'page' : undefined}>
          {label}
        </Link>)}
        {indicator.ready && <span
          className="blog-nav-indicator"
          aria-hidden="true"
          style={{ width: indicator.width, transform: `translateX(${indicator.left}px) rotate(-3deg)` }}
        />}
      </nav>
      <button className="blog-mode" type="button" aria-label={mode === 'dark' ? '切换至浅色' : '切换至深色'} onClick={toggleMode}>
        <SunOutlined aria-hidden="true" />
        <MoonOutlined aria-hidden="true" />
      </button>
    </header>
    <Suspense fallback={<main className={mainClass} id="main-content" tabIndex={-1}>
      <div className="route-loading" role="status">正在加载页面…</div>
    </main>}>
      <PageContent className={mainClass}>
        <RouteError key={pathname}>{children}</RouteError>
      </PageContent>
    </Suspense>
  </div>;
}
