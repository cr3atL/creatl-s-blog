import { Link } from 'react-router-dom';
import ResponsiveLayout from '../components/ResponsiveLayout';
import { published } from '../data/articles';
import archiveLogs from '../data/archiveLogs';
import '../styles/pages/content-pages.css';

const timeline = [
  ...published.map(post => ({ ...post, type: 'post' as const })),
  ...archiveLogs.map(log => ({ ...log, type: 'update' as const, date: log.date.replaceAll('.', '-') })),
].sort((a, b) => b.date.localeCompare(a.date));

const years = [...new Set(timeline.map(entry => entry.date.slice(0, 4)))];

export default function Archive() {
  return <ResponsiveLayout blog>
    <div className="content-page blog-archive">
      <h1>归档</h1>
      {years.map(year => {
        const entries = timeline.filter(item => item.date.startsWith(year));
        return <section key={year} data-motion-section>
          <h2>{year}</h2>
          <ul>{entries.map((entry, index) => {
            const isPost = entry.type === 'post';
            const row = <>
              <time dateTime={entry.date} className={entries[index - 1]?.date === entry.date ? 'same-day' : undefined}>
                {entry.date.slice(5).replace('-', '.')}
              </time>
              <span>{entry.title}</span><small>{isPost ? '文章' : '更新'}</small>
            </>;
            return <li key={entry.id}>{isPost
              ? <Link to={entry.path} state={{ from: '/archive' }}>{row}</Link>
              : <details><summary>{row}</summary><p>{entry.summary}</p></details>}
            </li>;
          })}</ul>
        </section>;
      })}
    </div>
  </ResponsiveLayout>;
}
