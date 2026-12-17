import { useParams } from 'react-router-dom';
import { published } from '../data/articles';
import ArticleHeader from '../components/ArticleHeader';
import ResponsiveLayout from '../components/ResponsiveLayout';
import NotFound from './NotFound';
import '../styles/pages/content-pages.css';
import '../styles/pages/article.css';

export default function Note() {
  const { slug } = useParams();
  const entry = published.find(post => post.path === `/article/${slug}`);
  if (!entry?.content) return <NotFound />;
  return <ResponsiveLayout blog>
    <article className="content-page content-page--narrow article-reader">
      <ArticleHeader date={entry.date} />
      <h1>{entry.title}</h1>
      {entry.content.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </article>
  </ResponsiveLayout>;
}
