import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import About from './About';
import Article from './Article';
import BreakpointArticle from './BreakpointArticle';
import { lookupReference } from '../articles/breakpoint/references';
import { previewPhotos } from '../articles/breakpoint/previewPhotos';
import wikiHtml from '../../wiki/index.html?raw';
import Home from './Home';
import DirectoryHome from './DirectoryHome';
import NotFound from './NotFound';
import Tools from './Tools';
import Games from './Games';
import { trackEvent } from '../utils/analytics';
import socialLinks from '../data/socialLinks';
import archiveLogs from '../data/archiveLogs';
import { articles } from '../data/articles';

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

  test('the common home content remains available with the legacy theme parameter', async () => {
    document.documentElement.dataset.uiTheme = 'legacy';
    show(<Home />);
    expect(await screen.findByRole('heading', { name: '桔子酱 / creatL' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /音游曲库/ })).toBeInTheDocument();
  });

  test('old folder links still open the right section', async () => {
    show(<Home />, '/?folder=catalog');
    expect(await screen.findByRole('list', {name: '音游曲库'})).toBeInTheDocument();
  });

  test('legacy tool directory preserves destinations and analytics', () => {
    show(<DirectoryHome />);
    fireEvent.click(screen.getByRole('button', { name: /小工具/ }));
    const list = screen.getByRole('list', { name: '小工具' });
    expect(within(list).getByRole('link', { name: /随机兔子图片/ })).toHaveAttribute('href', '/randomssiba');
    expect(within(list).getAllByRole('link')).toHaveLength(1);
    fireEvent.click(within(list).getByRole('link', { name: /随机兔子图片/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/randomssiba');
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', 'Random_Image');
  });

  test('home catalog directory preserves all game destinations', () => {
    show(<DirectoryHome />);
    fireEvent.click(screen.getByRole('button', { name: /音游曲库/ }));
    for (const [name, path] of [['maimai DX', 'maimai'], ['CHUNITHM', 'chunithm'], ['SOUND VOLTEX', 'sdvx']]) {
      expect(screen.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', '/songs/' + path);
    }
  });

  test('home social links preserve every account and analytics event', () => {
    show(<DirectoryHome />);
    for (const link of socialLinks) {
      fireEvent.click(screen.getByRole('button', { name: link.label, exact: true }));
      expect(trackEvent).toHaveBeenCalledWith('Social_Media', 'Click', link.platform);
      expect(window.open).toHaveBeenCalledWith(link.url, '_blank');
    }
  });

  test('home shows original logo, current updates and writing destination', () => {
    show(<DirectoryHome />);
    expect(screen.getByRole('img', { name: 'creatL' })).toBeInTheDocument();
    const updates = screen.getByRole('list', { name: '最近更新' });
    expect(within(updates).getAllByRole('listitem')).toHaveLength(archiveLogs.length);
    for (const log of archiveLogs) expect(within(updates).getByText(log.title)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /文章与记录/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/article');
    expect(trackEvent).toHaveBeenCalledWith('Navigation', 'Click', 'Writing_Preview');
  });

  test('home directory has five real entries and no invented status', () => {
    show(<DirectoryHome />);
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
    const home = show(<DirectoryHome />);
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
    expect(screen.getByRole('heading', { name: '作品' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '游戏' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '工具' })).toHaveAttribute('href', '/tools');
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
    const links = within(screen.getByRole('article')).getAllByRole('link').filter(a => !a.closest('details'));
    expect(links.some(a => /\.(wikipedia|wikimedia)\.org$/.test(a.hostname))).toBe(false);
    const references = links.filter(a => a.pathname === '/creatl-s-blog/wiki/');
    const mirror = new DOMParser().parseFromString(wikiHtml, 'text/html');
    expect(references).toHaveLength(70);
    expect(new Set(references.map(a => a.hash)).size).toBe(70);
    for (const link of references) {
      const entry = mirror.getElementById(link.hash.slice(1));
      expect(entry?.querySelector('h1')?.textContent).toBeTruthy();
      expect(link.dataset.reference).toBe(entry.id);
      expect(lookupReference(entry.id)).toMatchObject({
        title: entry.querySelector('h1').textContent.trim(),
        text: entry.querySelector('p')?.textContent.trim() || entry.querySelector('img').alt,
      });
      if (entry.classList.contains('photo')) {
        expect(entry.querySelector('img')?.alt).toBeTruthy();
        expect(entry.querySelector('a[href^="https://commons.wikimedia.org/"]')).toBeTruthy();
      } else {
        expect(entry.querySelector('p')?.textContent).toBeTruthy();
        expect(entry.querySelector('a[href^="https://zh.wikipedia.org/w/index.php?oldid="]')).toBeTruthy();
      }
    }
  });

  test('the article credits each local preview photo and names its external destinations', () => {
    show(<BreakpointArticle />, '/article/breakpoint');
    const article = screen.getByRole('article');
    const references = [...article.querySelectorAll('a[data-reference]')];
    const previews = references.map(link => lookupReference(link.dataset.reference));
    const credits = screen.getByText('词条配图来源').closest('details');
    expect(credits.open).toBe(false);
    expect(credits.querySelectorAll('a[href^="https://commons.wikimedia.org/wiki/File:"]')).toHaveLength(previewPhotos.size);
    expect(previewPhotos.size).toBeGreaterThan(0);
    for (const photo of previewPhotos.values()) {
      expect(photo).toMatch(/\.jpg$/);
      expect(previews.some(entry => entry.photo === photo)).toBe(true);
    }
    const external = [...article.querySelectorAll('p a[href^="https://"]')].filter(a => !a.hash);
    expect(external).toHaveLength(17);
    for (const link of external) {
      const entry = lookupReference(link.dataset.reference);
      expect(entry.title).not.toBe(link.hostname);
      expect(entry.text).toBe(link.hostname);
    }
  });

  test('touch readers reveal one word, follow the caption or photo, and dismiss without navigating', () => {
    show(<BreakpointArticle />, '/article/breakpoint');
    const article = screen.getByRole('article');
    const mine = screen.getByText('采矿');
    const friend = screen.getByText('朋友');
    const train = screen.getByText('排队');
    const note = () => article.querySelector('.reading-word-note');
    expect(note()).toBeNull();
    expect(fireEvent.click(mine)).toBe(false);
    expect(mine).toHaveAccessibleDescription('我的世界');
    expect(mine).toHaveAttribute('aria-expanded', 'true');
    expect(note().href).toBe(mine.href);
    const panel = note().closest('.reading-popover');
    expect(panel.querySelector('img')).toHaveAttribute('src', previewPhotos.get('p1396233'));
    const explanation = within(panel).getByText(/Mojang Studios/);
    expect(note()).toHaveAccessibleDescription(explanation.textContent);
    fireEvent.click(explanation);
    expect(panel).toBeInTheDocument();
    expect(fireEvent.click(friend)).toBe(false);
    expect(panel).not.toBeInTheDocument();
    expect(mine).not.toHaveAttribute('aria-describedby');
    expect(article.querySelectorAll('[aria-expanded="true"]')).toHaveLength(1);
    expect(friend).toHaveAccessibleDescription('土拨鼠');
    fireEvent.click(friend);
    expect(note()).toBeNull();
    expect(fireEvent.click(train)).toBe(false);
    const title = screen.getByRole('link', { name: '铁路12306' });
    expect(title).toHaveAttribute('href', 'https://www.12306.cn/');
    expect(title).toHaveAttribute('target', '_blank');
    expect(title).toHaveAttribute('rel', 'noopener noreferrer');
    expect(title).toHaveAccessibleDescription('www.12306.cn');
    const photo = title.querySelector('img');
    expect(photo).toHaveAttribute('src', previewPhotos.get('www.12306.cn'));
    expect(fireEvent.click(photo)).toBe(true);
    fireEvent.error(photo);
    expect(photo).not.toBeVisible();
    expect(fireEvent.click(title)).toBe(true);
    title.focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(train).toHaveFocus();
    expect(note()).toBeNull();
    expect(fireEvent.click(train, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(train, { metaKey: true })).toBe(true);
    expect(note()).toBeNull();
    const [baidu, sogou] = screen.getAllByText('查一夏');
    fireEvent.click(baidu);
    expect(note()).toHaveTextContent('百度');
    fireEvent.click(sogou);
    expect(note()).toHaveTextContent('搜狗');
    expect(note().href).toBe(sogou.href);
    expect(note().querySelector('img')).toBeNull();
    expect(fireEvent.click(screen.getByText('这个傻逼'))).toBe(false);
    expect(note()).toHaveTextContent('本文');
    expect(note()).toHaveAttribute('href', '#article-top');
    fireEvent.click(article);
    expect(note()).toBeNull();
    fireEvent.click(mine);
    fireEvent.click(document.body);
    expect(article.querySelector('.reading-popover')).toBeNull();
  });

  test('wide readers can preview and dismiss references without changing the original links', ({ onTestFinished }) => {
    const viewport = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal('matchMedia', () => viewport);
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    onTestFinished(() => vi.unstubAllGlobals());
    show(<BreakpointArticle />, '/article/breakpoint');
    const article = within(screen.getByRole('article'));
    const geology = article.getByRole('link', { name: '地质学' });
    const park = article.getByRole('link', { name: '公园' });
    const note = () => screen.queryByRole('complementary', { name: '词条旁注' });
    expect(note()).toHaveTextContent('我的世界');
    expect(note().querySelector('img')).toHaveAttribute('src', previewPhotos.get('p1396233'));
    const train = article.getByRole('link', { name: '排队' });
    fireEvent.mouseOver(train);
    expect(note()).toHaveTextContent('铁路12306');
    expect(within(note()).getByRole('link').href).toBe(train.href);
    expect(fireEvent.click(train)).toBe(true);
    fireEvent.mouseOver(geology);
    expect(geology).toHaveAccessibleDescription(/盗墓笔记/);
    expect(within(note()).getByRole('link')).toHaveAttribute('href', geology.href);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(note()).toBeNull();
    expect(geology).not.toHaveAttribute('aria-describedby');
    fireEvent.focus(park);
    expect(note()).toHaveTextContent('侏罗纪公园');
    const python = article.getByRole('link', { name: '球蟒' });
    fireEvent.mouseOver(python);
    expect(within(note()).getByRole('heading')).toHaveTextContent('球蟒');
    expect(within(note()).queryByText('球蟒', { selector: 'span' })).toBeNull();
    expect(park).not.toHaveAttribute('aria-describedby');
    viewport.matches = false;
    fireEvent(viewport, new Event('change'));
    fireEvent.mouseOver(geology);
    expect(note()).toBeNull();
    expect(python).not.toHaveAttribute('aria-describedby');
    expect(geology).toHaveAttribute('target', '_blank');
    expect(fireEvent.click(geology)).toBe(false);
    expect(geology).toHaveAccessibleDescription('盗墓笔记');
    viewport.matches = true;
    fireEvent(viewport, new Event('change'));
    expect(screen.queryByRole('link', { name: '盗墓笔记' })).toBeNull();
    expect(note()).toHaveTextContent('我的世界');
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

  test('a draft reports its progress and records the original event', ({ onTestFinished }) => {
    const draft = { id: 'test-draft', title: '测试草稿', summary: '草稿摘要', date: '2026-12-17' };
    articles.push(draft);
    onTestFinished(() => { articles.pop(); });
    show(<Article />);
    expect(screen.getByText('尚未完成，暂无全文')).toBeInTheDocument();
    expect(screen.getByText(draft.summary)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '查看进度 测试草稿' }));
    expect(mockMessageInfo).toHaveBeenCalledWith('这篇还没写完 >_<');
    expect(trackEvent).toHaveBeenCalledWith('Article', 'Click', draft.id);
  });

  test('about links to the blog source, tools and games', () => {
    show(<About />, '/about');
    expect(screen.getByRole('heading', { level: 1, name: '关于本站' })).toBeInTheDocument();
    const source = screen.getByRole('link', { name: '查看源码' });
    expect(source).toHaveAttribute('href', 'https://github.com/cr3atL/creatl-s-blog');
    expect(source).toHaveAttribute('rel', 'noopener noreferrer');
    fireEvent.click(screen.getByRole('link', { name: '工具' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/tools');
    fireEvent.click(screen.getByRole('link', { name: '游戏' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/games');
  });

  test('about explains copyright and republication separately from third-party material', () => {
    show(<About />);
    expect(screen.getByRole('heading', { level: 2, name: /版权.*转载/ })).toBeInTheDocument();
    const license = screen.getByRole('link', { name: 'CC BY 4.0' });
    expect(license).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/deed.zh-hans');
    expect(license).toHaveAttribute('rel', 'license');
    expect(screen.getByText(/原文链接/)).toBeInTheDocument();
    expect(screen.getByText(/第三方配图/)).toHaveTextContent(/配图.*授权/);
  });

  test('about omits the personal profile, social accounts and design reference', () => {
    show(<About />);
    expect(screen.queryByRole('img', { name: /头像/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/2007 年出生|浙江人|cubk\.cn/)).not.toBeInTheDocument();
    const destinations = screen.getAllByRole('link').map(link => link.getAttribute('href'));
    for (const link of socialLinks) {
      expect(destinations).not.toContain(link.url);
    }
  });

});
