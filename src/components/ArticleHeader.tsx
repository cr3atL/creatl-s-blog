import { useEffect, useState } from 'react';
import { Link, useHref, useLocation } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { getArticleViews } from '../utils/articleViews';

function ArticleViews({ path }: { path: string }) {
  const [views, setViews] = useState<number>();

  useEffect(() => {
    let active = true;
    // Skip a render discarded by StrictMode before sending a counting request.
    queueMicrotask(async () => {
      if (!active) return;
      const count = await getArticleViews(path).catch(() => null);
      if (active && count !== null) setViews(count);
    });
    return () => { active = false; };
  }, [path]);

  return views && <span className="article-views">{views.toLocaleString('zh-CN')} 次阅读</span>;
}

export default function ArticleHeader({ date }: { date: string }) {
  const { state, pathname } = useLocation();
  const path = useHref(pathname.replace(/\/+$/, ''));
  const from = state?.from;
  const [to, label] = from === '/' ? ['/', '主页']
    : from === '/about' ? ['/about', '关于本站']
    : from === '/archive' ? ['/archive', '归档'] : ['/article', '文章与记录'];
  return <header>
    <Link to={to}><ArrowLeftOutlined aria-hidden="true" /> {label}</Link>
    <span className="article-meta">
      <time dateTime={date}>{date.replaceAll('-', '.')}</time>
      <ArticleViews key={path} path={path} />
    </span>
  </header>;
}
