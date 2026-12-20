import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { articles } from '../data/articles';
import '../styles/pages/article.css';

function DraftProgress({ title }: { title: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(timeout);
  }, [visible]);
  return <div className="article-feed__progress">
    <button type="button" onClick={() => setVisible(true)} aria-label={`查看进度 ${title}`}>查看进度</button>
    {visible && <span role="status">这篇还没写完 &gt;_&lt;</span>}
  </div>;
}

export default function Article() {
  return (
    <div className="content-page article-page">
      <h1 data-motion-section>文章</h1>
      {articles.length === 0 ? <p role="status">暂时没有文章。</p> :
        <ul className="article-feed">
          {articles.map(article => <li key={article.id} className="article-feed__entry" data-motion-section>
            <time dateTime={article.date}>{article.date.replaceAll('-', '.')}</time>
            <div className="article-feed__body">
              <h2>{article.path ? <Link to={article.path}><span data-post-path={article.path}>{article.title}</span></Link> : article.title}</h2>
              <p>{article.summary}</p>
              {!article.path && <span className="article-feed__unfinished">尚未完成，暂无全文</span>}
            </div>
            {!article.path && <DraftProgress title={article.title} />}
          </li>)}
        </ul>}
    </div>
  );
}
