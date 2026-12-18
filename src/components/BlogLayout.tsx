import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import usePageMotion from '../motion/usePageMotion';
import { OrangeMark } from './CallingCardArt';
import { ChristmasMark, isChristmasSeason } from './ChristmasArt';
import BlogDoodles from './BlogDoodles';
import '../styles/blog.css';

const links = [
  ['/', '主页'], ['/article', '文章'], ['/archive', '归档'], ['/tools', '作品'], ['/about', '关于'],
] as const;
const modeKey = 'creatl.blog.appearance';

function initialDark() {
  try {
    const saved = localStorage.getItem(modeKey);
    if (saved) return saved === 'dark';
  } catch { /* Storage can be disabled. */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export default function BlogLayout({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(initialDark);
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const main = useRef<HTMLElement>(null);
  usePageMotion(main, pathname);
  const [, section, detail] = pathname.split('/');
  const active = section === 'home' ? '/' : ['games', 'songs'].includes(section) ? '/tools' : '/' + section;
  const wide = section === 'songs' && Boolean(detail);
  const reading = section === 'article' && Boolean(detail);

  useLayoutEffect(() => {
    if (navigation !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [pathname, hash, navigation]);

  function toggleMode() {
    setDark(!dark);
    try { localStorage.setItem(modeKey, dark ? 'light' : 'dark'); } catch { /* Apply for this page. */ }
  }

  return <div className={wide ? 'blog-site blog-site--wide' : 'blog-site'} data-mode={dark ? 'dark' : 'light'}>
    <a className="blog-skip" href="#main-content">跳到正文</a>
    {!wide && !reading && <BlogDoodles />}
    <header className="blog-header">
      <Link to="/" className="blog-brand" aria-label="creatl 主页">
        {isChristmasSeason() ? <ChristmasMark /> : <OrangeMark />}creatl
      </Link>
      <nav aria-label="主导航">
        {links.map(([to, label]) => <Link to={to} key={to} aria-current={active === to ? 'page' : undefined}>
          {label}
        </Link>)}
      </nav>
      <button className="blog-mode" type="button" aria-label={dark ? '切换至浅色' : '切换至深色'} onClick={toggleMode}>
        <SunOutlined aria-hidden="true" />
        <MoonOutlined aria-hidden="true" />
      </button>
    </header>
    <main ref={main} id="main-content" tabIndex={-1} className={active === '/' ? 'blog-main blog-main--home' : 'blog-main'}>
      {children}
    </main>
  </div>;
}
