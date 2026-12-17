import { useEffect } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { Link } from 'react-router-dom';
import { breakpoint, markdown } from '../articles/breakpoint';
import ResponsiveLayout from '../components/ResponsiveLayout';
import '../styles/pages/content-pages.css';
import '../styles/pages/article.css';

const photos = import.meta.glob<string>('../articles/breakpoint/*.webp', {
  eager: true, import: 'default',
});

const components: Components = {
  a({ href, children }) {
    if (href === './index.md') return <a href="#article-top">{children}</a>;
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
  },
  p({ node, children }) {
    const image = node?.children[0];
    if (node?.children.length === 1 && image?.type === 'element' && image.tagName === 'img') {
      const { src, alt, title } = image.properties;
      const url = photos['../articles/breakpoint/' + String(src).replace(/^\.\//, '')];
      return <figure>
        <img src={url} alt={String(alt)} loading="lazy" decoding="async" />
        {title && <figcaption>{String(title)}</figcaption>}
      </figure>;
    }
    return <p>{children}</p>;
  },
};

export default function BreakpointArticle() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = breakpoint.title + " · creatL";
    return () => { document.title = previousTitle; };
  }, []);

  return <ResponsiveLayout>
    <article className="content-page content-page--narrow article-reader" id="article-top" lang="zh-CN">
      <header>
        <Link to="/article">← 文章与记录</Link>
        <time dateTime={breakpoint.date}>{breakpoint.date.replaceAll('-', '.')}</time>
      </header>
      <Markdown components={components} skipHtml>{markdown}</Markdown>
    </article>
  </ResponsiveLayout>;
}
