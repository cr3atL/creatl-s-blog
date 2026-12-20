import { Link } from 'react-router-dom';
import { OrangeMark } from '../components/CallingCardArt';
import '../styles/pages/not-found.css';

export default function NotFound() {
  return (
    <div className="content-page not-found-page" data-motion-section>
      <span className="not-found-code" aria-hidden="true">4<OrangeMark />4</span>
      <h1>找不到这个页面</h1>
      <p>链接可能有误，或页面已经移动。</p>
      <Link className="blog-action" to="/">返回首页</Link>
    </div>
  );
}
