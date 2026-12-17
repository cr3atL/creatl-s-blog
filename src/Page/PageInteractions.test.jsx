import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import About from './About';
import Article from './Article';
import BreakpointArticle from './BreakpointArticle';
import wikiHtml from '../../wiki/index.html?raw';
import Home from './Home';
import NotFound from './NotFound';
import Tools from './Tools';
import Games from './Games';
import { trackEvent } from '../utils/analytics';
import socialLinks from '../data/socialLinks';
import archiveLogs from '../data/archiveLogs';

const mockMessageInfo = vi.hoisted(() => vi.fn());
vi.mock('../components/ResponsiveLayout', () => ({ default: ({ children }) => <>{children}</> }));
vi.mock('../utils/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('antd', () => {
  const Form = ({ children, onFinish, ...props }) => <form {...props} onSubmit={event => { event.preventDefault(); onFinish?.(); }}>{children}</form>;
  Form.Item = ({ children, label, name }) => <div>{label && <label htmlFor={name}>{label}</label>}{children && name ? <div>{children}</div> : children}</div>;
  return {
    Button: ({ children, loading, icon, size, type, htmlType, ...props }) => <button {...props} type={htmlType || 'button'}>{children}</button>,
    Form,
    Input: props => <input {...props} />,
    message: { useMessage: () => [{ info: mockMessageInfo }, <div key="holder" />] },
  };
});

function Location() { const location = useLocation(); return <span data-testid="location">{location.pathname}{location.search}</span>; }
function show(page, initial = '/') { return render(<MemoryRouter initialEntries={[initial]}>{page}<Location /></MemoryRouter>); }

describe('critical page interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, 'open').mockImplementation(() => null);
    document.documentElement.dataset.uiTheme = 'creatl-brand';
  });

  test('the common home content remains available with the legacy theme parameter', () => {
    document.documentElement.dataset.uiTheme = 'legacy';
    show(<Home />);
    expect(screen.getByRole('heading', { name: '桔子酱 / creatL' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /音游曲库/ })).toBeInTheDocument();
  });

  test('home tool directory preserves destinations and analytics', () => {
    show(<Home />);
    fireEvent.click(screen.getByRole('button', { name: /小工具/ }));
    const list = screen.getByRole('list', { name: '小工具' });
    expect(within(list).getByRole('link', { name: /随机兔子图片/ })).toHaveAttribute('href', '/randomssiba');
    expect(within(list).getAllByRole('link')).toHaveLength(1);
    fireEvent.click(within(list).getByRole('link', { name: /随机兔子图片/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/randomssiba');
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', 'Random_Image');
  });

  test('home catalog directory preserves all game destinations', () => {
    show(<Home />);
    fireEvent.click(screen.getByRole('button', { name: /音游曲库/ }));
    for (const [name, path] of [['maimai DX', 'maimai'], ['CHUNITHM', 'chunithm'], ['SOUND VOLTEX', 'sdvx']]) {
      expect(screen.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', '/songs/' + path);
    }
  });

  test('home social links preserve every account and analytics event', () => {
    show(<Home />);
    for (const link of socialLinks) {
      fireEvent.click(screen.getByRole('button', { name: link.label, exact: true }));
      expect(trackEvent).toHaveBeenCalledWith('Social_Media', 'Click', link.platform);
      expect(window.open).toHaveBeenCalledWith(link.url, '_blank');
    }
  });

  test('home shows original logo, current updates and writing destination', () => {
    show(<Home />);
    expect(screen.getByRole('img', { name: 'creatL' })).toBeInTheDocument();
    const updates = screen.getByRole('list', { name: '最近更新' });
    expect(within(updates).getAllByRole('listitem')).toHaveLength(archiveLogs.length);
    for (const log of archiveLogs) expect(within(updates).getByText(log.title)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /文章与记录/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/article');
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', 'Writing_Preview');
  });

  test('home directory has five real entries and no invented status', () => {
    show(<Home />);
    expect(within(screen.getByRole('list', { name: '主目录' })).getAllByRole('listitem')).toHaveLength(5);
    expect(screen.queryByText('READY')).not.toBeInTheDocument();
    expect(screen.queryByText('STANDBY')).not.toBeInTheDocument();
  });

  test.each([
    ['随机兔子图片', '/randomssiba'],
    ['音游曲库', '/songs'],
  ])('tools preserve %s destination and analytics', (name, path) => {
    show(<Tools />);
    fireEvent.click(screen.getByRole('link', { name: new RegExp(name) }));
    expect(screen.getByTestId('location')).toHaveTextContent(path);
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', 'Tools_Page');
  });

  test.each([
    ['垃圾 vs 垃圾', 'https://cr3atl.github.io/trash-vs-garbage/', 'Trash_vs_Garbage'],
    ['幻想乡巡游 · 东方派对', 'https://cr3atl.github.io/touhou-project-partygame/', 'Touhou_Project_Partygame'],
    ['再来一脚（停更）', 'https://cr3atl.github.io/engine-start-random/', 'Engine_Start_Random'],
    ['赤隼 · Roadster（停更）', 'https://cr3atl.github.io/car-flycontral/roadster.html', 'Car_Flycontral'],
  ])('game folder exposes %s as a playable external game without navigating away', (name, url, label) => {
    const home = show(<Home />);
    fireEvent.click(screen.getByRole('button', { name: '游戏', exact: true }));
    const game = screen.getByRole('link', { name, exact: true });
    expect(game).toHaveAttribute('href', url);
    expect(game).toHaveAttribute('target', '_blank');
    expect(game).toHaveAttribute('rel', 'noopener noreferrer');
    fireEvent.click(game);
    expect(screen.getByTestId('location')).toHaveTextContent('/?folder=games');
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', label);
    home.unmount();
    const tools = show(<Tools />, '/tools');
    expect(screen.queryByRole('link', { name: new RegExp(name) })).not.toBeInTheDocument();
    tools.unmount();
    show(<Games />, '/games');
    expect(screen.getByRole('heading', { name: '游戏', exact: true })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: '内容目录' })).not.toBeInTheDocument();
    const pageGame = screen.getByRole('link', { name: new RegExp(name) });
    expect(pageGame).toHaveAttribute('href', url);
    expect(pageGame).toHaveAttribute('target', '_blank');
    expect(pageGame).toHaveAttribute('rel', 'noopener noreferrer');
    fireEvent.click(pageGame);
    expect(screen.getByTestId('location')).toHaveTextContent('/games');
    expect(trackEvent).toHaveBeenLastCalledWith('Navigation', 'Click', label);
  });

  test('not found returns home and keeps its error code decorative', () => {
    show(<NotFound />, '/missing-page');
    fireEvent.click(screen.getByRole('button', { name: '返回首页' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/');
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', 'NotFound_ReturnHome');
    expect(screen.getByText('404')).toHaveAttribute('aria-hidden', 'true');
  });

  test('each wiki link has a local entry and keeps its source credit', () => {
    show(<BreakpointArticle />, '/article/breakpoint');
    const links = within(screen.getByRole('article')).getAllByRole('link');
    expect(links.some(a => /\.(wikipedia|wikimedia)\.org$/.test(a.hostname))).toBe(false);
    const references = links.filter(a => a.pathname === '/creatl-s-blog/wiki/');
    const mirror = new DOMParser().parseFromString(wikiHtml, 'text/html');
    expect(references).toHaveLength(70);
    expect(new Set(references.map(a => a.hash)).size).toBe(70);
    for (const link of references) {
      const entry = mirror.getElementById(link.hash.slice(1));
      expect(entry?.querySelector('h1')?.textContent).toBeTruthy();
      if (entry.classList.contains('photo')) {
        expect(entry.querySelector('img')?.alt).toBeTruthy();
        expect(entry.querySelector('a[href^="https://commons.wikimedia.org/"]')).toBeTruthy();
      } else {
        expect(entry.querySelector('p')?.textContent).toBeTruthy();
        expect(entry.querySelector('a[href^="https://zh.wikipedia.org/w/index.php?oldid="]')).toBeTruthy();
      }
    }
  });

  test('the new article opens from the feed and keeps links, photographs and captions', () => {
    const { unmount } = show(<Article />, '/article');
    const link = screen.getByRole('link', { name: /电钻/ });
    fireEvent.click(link);
    expect(screen.getByTestId('location')).toHaveTextContent('/article/breakpoint');
    unmount();

    show(<BreakpointArticle />, '/article/breakpoint');
    const post = within(screen.getByRole('article'));
    expect(post.getByRole('heading', { level: 1 })).toHaveTextContent('电钻');
    expect(post.getByRole('link', { name: '蟒蛇语言' }).hash).toBe('#p694728');
    expect(post.getByRole('link', { name: '这个傻逼' })).toHaveAttribute('href', '#article-top');
    expect(post.getAllByRole('blockquote')).toHaveLength(5);
    expect(post.getAllByRole('img')).toHaveLength(4);
    for (const image of post.getAllByRole('img')) {
      expect(image.getAttribute('src')).toMatch(/\.webp$/);
      expect(image.closest('figure').querySelector('figcaption')).not.toBeEmptyDOMElement();
    }
  });

  test('article still reports unfinished work and records the original event', () => {
    show(<Article />);
    expect(screen.getByText('尚未完成，暂无全文')).toBeInTheDocument();
    expect(screen.getByText('随手写一点入门体验和个人理解。')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /查看进度 Osu!mania 怎么玩/ }));
    expect(mockMessageInfo).toHaveBeenCalledWith('这篇还没写完 >_<');
    expect(trackEvent).toHaveBeenCalledWith('Article', 'Click', 'osu-mania-how-to-play');
  });

  test('about preserves avatar and every real social account without duplicate links', () => {
    show(<About />);
    expect(screen.getByAltText('creatL 头像')).toBeInTheDocument();
    for (const link of socialLinks) {
      const contact = screen.getByRole('link', { name: new RegExp(link.label.replace(/[!]/g, '\\!')) });
      expect(contact).toHaveAttribute('href', link.url);
      fireEvent.click(contact);
      expect(trackEvent).toHaveBeenCalledWith('Social_Media', 'Click', link.platform);
      expect(window.open).toHaveBeenCalledWith(link.url, '_blank', 'noopener,noreferrer');
    }
    expect(screen.getAllByRole('link')).toHaveLength(socialLinks.length);
  });

});
