import { lazy, useLayoutEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRightOutlined, GithubOutlined } from '@ant-design/icons';
import ResponsiveLayout from '../components/ResponsiveLayout';
import { CharacterSticker, NameUnderline } from '../components/CallingCardArt';
import { ChristmasSticker, isChristmasSeason } from '../components/ChristmasArt';
import { published } from '../data/articles';
import socialLinks from '../data/socialLinks';
import { trackEvent } from '../utils/analytics';
import '../styles/pages/calling-card.css';

const DirectoryHome = lazy(() => import('./DirectoryHome'));
const profiles = socialLinks.filter(({ key }) => ['github', 'bilibili', 'osu'].includes(key));

function ProfileIcon({ name }: { name: string }) {
  if (name === 'github') return <GithubOutlined aria-hidden="true" />;
  return <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" aria-hidden="true">
    {name === 'bilibili' ? <>
      <path d="m7 2.5 3.3 3.4m6.7-3.4L13.7 6M8 12v3m8-3v3"/>
      <rect x="1.8" y="6.2" width="20.4" height="14.8" rx="3.6"/>
    </> : <>
      <circle cx="12" cy="12" r="10.25"/><circle cx="12" cy="12" r="6.6" fill="currentColor" stroke="none"/>
    </>}
  </svg>;
}

export default function Home() {
  const { search, hash } = useLocation();
  useLayoutEffect(() => {
    if (hash === '#profile-bio') {
      document.getElementById('profile-bio')?.scrollIntoView?.({ block: 'center' });
    }
  }, [hash]);
  const theme = document.documentElement.dataset.uiTheme;
  // Keep bookmarks into the old keyboard-driven directory working.
  if ((theme && theme !== 'creatl-brand') || new URLSearchParams(search).has('folder')) {
    return <DirectoryHome />;
  }

  return <ResponsiveLayout blog>
    <section className="calling-card" aria-labelledby="profile-name" data-motion-section>
      <div className="calling-card__intro">
        <h1 id="profile-name">
          <span className="calling-card__hello">你好，我是</span>
          <span className="calling-card__name">桔子ちゃん!<NameUnderline /></span>
        </h1>
        <div className="calling-card__bio" id="profile-bio">
          <p>
            桔子酱是一名旅游专业的学生，不过他更喜欢的貌似是<span>计算机科学</span>。因为专业不对口，他正借助 AI 自学编程，目前还只能算个 <span>AI coder</span>。这是他做的<span><Link to="/tools">小工具</Link>和<Link to="/games">小游戏</Link>。</span>
          </p>
          <p>
            他平常最喜欢玩下落式定轨音游，比如说 osu! 和 <span>beatmania IIDX</span>。他也是个摩托车爱好者，短期的梦想就是骑着摩托车走遍全国。所以他正在赚钱，为这件大事做准备。
          </p>
        </div>
      </div>
      {isChristmasSeason() ? <ChristmasSticker /> : <CharacterSticker />}
      <div className="calling-card__social">
        {profiles.map(link => <a key={link.key} href={link.url} target="_blank" rel="noopener noreferrer"
          onClick={() => trackEvent('Social_Media', 'Click', link.platform)}>
          <ProfileIcon name={link.key} />{link.key === 'osu' ? 'osu!' : link.label}
        </a>)}
      </div>
    </section>
    {published.length > 0 && <section className="latest-posts" aria-labelledby="latest-title" data-motion-section>
      <header>
        <h2 id="latest-title">最近文章</h2>
        <Link to="/article" onClick={() => trackEvent('Navigation', 'Click', 'Writing_Preview')}>
          查看全部 <ArrowRightOutlined aria-hidden="true" />
        </Link>
      </header>
      <ul>{published.slice(0, 2).map(post => <li key={post.id}>
        <Link to={post.path} state={{ from: '/' }}>
          <span>{post.title}</span><time dateTime={post.date}>{post.date.replaceAll('-', '.')}</time>
        </Link>
      </li>)}</ul>
    </section>}
  </ResponsiveLayout>;
}
