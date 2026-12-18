import { useEffect, useState } from 'react';
import { Link, useHref, useLocation } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { fetchCounterData } from '@vercount/core';

function ArticleViews({ path }: { path: string }) {
  const [views, setViews] = useState<number>();

  useEffect(() => {
    let active = true;
    // Skip a render discarded by StrictMode before sending a counting request.
    queueMicrotask(async () => {
      if (!active) return;
      const url = new URL(path, window.location.origin).href;
      const data = await fetchCounterData({ url }).catch(() => null);
      if (active && data && Number.isSafeInteger(data.page_pv) && data.page_pv > 0) {
        setViews(data.page_pv);
      }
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
