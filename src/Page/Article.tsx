import { Button, message } from 'antd';
import { Link } from 'react-router-dom';
import { articles } from '../data/articles';
import ResponsiveLayout from '../components/ResponsiveLayout';
import { trackEvent } from '../utils/analytics';
import '../styles/pages/content-pages.css';
import '../styles/pages/article.css';

export default function Article() {
  const [messageApi, contextHolder] = message.useMessage();
  return <ResponsiveLayout blog>
    {contextHolder}
    <div className="content-page article-page">
      <h1 data-motion-section>文章</h1>
      {articles.length === 0 ? <p role="status">暂时没有文章。</p> :
        <ul className="article-feed">
          {articles.map(article => <li key={article.id} className="article-feed__entry" data-motion-section>
            <time dateTime={article.date}>{article.date.replaceAll('-', '.')}</time>
            <div className="article-feed__body">
              <h2>{article.path ? <Link to={article.path}>{article.title}</Link> : article.title}</h2>
              <p>{article.summary}</p>
              {!article.path && <span className="article-feed__unfinished">尚未完成，暂无全文</span>}
            </div>
            {!article.path && <Button onClick={() => {
              trackEvent('Article', 'Click', article.id);
              messageApi.info('这篇还没写完 >_<');
            }} aria-label={`查看进度 ${article.title}`}>查看进度</Button>}
          </li>)}
        </ul>}
    </div>
  </ResponsiveLayout>;
}
