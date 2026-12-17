import { useParams } from 'react-router-dom';
import { published } from '../data/articles';
import ArticleReader from '../components/ArticleReader';
import ResponsiveLayout from '../components/ResponsiveLayout';
import NotFound from './NotFound';

export default function Note() {
  const { slug } = useParams();
  const entry = published.find(post => post.path === `/article/${slug}`);
  if (!entry?.content) return <NotFound />;
  return <ResponsiveLayout blog>
    <ArticleReader date={entry.date}>
      <h1>{entry.title}</h1>
      {entry.content.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </ArticleReader>
  </ResponsiveLayout>;
}
