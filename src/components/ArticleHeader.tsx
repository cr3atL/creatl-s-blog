import { Link, useLocation } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

export default function ArticleHeader({ date }: { date: string }) {
  const { state } = useLocation();
  const from = state?.from;
  const [to, label] = from === '/' ? ['/', '主页']
    : from === '/about' ? ['/about', '关于本站']
    : from === '/archive' ? ['/archive', '归档'] : ['/article', '文章与记录'];
  return <header>
    <Link to={to}><ArrowLeftOutlined aria-hidden="true" /> {label}</Link>
    <time dateTime={date}>{date.replaceAll('-', '.')}</time>
  </header>;
}
